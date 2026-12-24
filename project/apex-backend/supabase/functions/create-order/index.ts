import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Authentication required" }, 401);
  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: { user }, error: userError } = await userClient.auth.getUser();
  if (userError || !user) return json({ error: "Invalid session" }, 401);
  try {
    const rawBody = await req.text();
    if (rawBody.length > 64_000) {
      return json({ error: "Checkout request is too large" }, 413);
    }
    const body = JSON.parse(rawBody) as {
      shipping_address?: unknown;
      items?: unknown;
      coupon_code?: unknown;
    };
    if (
      !body || typeof body !== "object" || !body.shipping_address ||
      Array.isArray(body.shipping_address) ||
      typeof body.shipping_address !== "object" ||
      Array.isArray(body.shipping_address) || !Array.isArray(body.items) ||
      body.items.length === 0 || body.items.length > 100 ||
      (body.coupon_code != null &&
        (typeof body.coupon_code !== "string" || body.coupon_code.length > 64))
    ) return json({ error: "Invalid checkout payload" }, 400);
    for (const item of body.items) {
      if (
        !item || typeof item !== "object" ||
        typeof item.product_id !== "string" ||
        (item.variant_id != null && typeof item.variant_id !== "string") ||
        !Number.isInteger(item.quantity) || item.quantity < 1 ||
        item.quantity > 999
      ) return json({ error: "Invalid item payload" }, 400);
    }
    const address = body.shipping_address as Record<string, unknown>;
    const requiredAddressFields = [
      "recipient_name",
      "line1",
      "city",
      "postal_code",
    ];
    if (
      requiredAddressFields.some((field) =>
        typeof address[field] !== "string" || !address[field].trim()
      ) || typeof address.country_code !== "string" ||
      !/^[A-Z]{2}$/.test(address.country_code)
    ) return json({ error: "Invalid shipping address" }, 400);
    const { data, error } = await admin.rpc("create_order", {
      p_user_id: user.id,
      p_email: user.email,
      p_shipping_address: body.shipping_address,
      p_items: body.items,
      p_coupon_code: body.coupon_code ?? null,
    });
    if (error) {
      const status = error.message.includes("Unauthorized") ? 403 : 422;
      return json({
        error: status === 403
          ? "Not authorized to create this order"
          : "Unable to create order with the supplied details",
      }, status);
    }
    return json({ order: data });
  } catch {
    return json({ error: "Malformed JSON request" }, 400);
  }
});

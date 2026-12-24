import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const rawBody = await req.text();
    if (rawBody.length > 8_000) {
      return json({ error: "Coupon request is too large" }, 413);
    }
    const { code, subtotal } = JSON.parse(rawBody) as {
      code?: unknown;
      subtotal?: unknown;
    };
    if (
      typeof code !== "string" || code.trim().length < 3 || code.length > 64 ||
      typeof subtotal !== "number" || !Number.isFinite(subtotal) ||
      subtotal < 0 || subtotal > 1_000_000_000
    ) return json({ error: "Invalid coupon payload" }, 400);
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await db.rpc("validate_coupon", {
      p_code: code,
      p_subtotal: subtotal,
    });
    if (error) return json({ error: "Coupon is invalid or unavailable" }, 422);
    return json(data);
  } catch {
    return json({ error: "Malformed JSON request" }, 400);
  }
});

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return json({ error: "Method not allowed" }, 405);
  const auth = req.headers.get("Authorization");
  if (!auth) return json({ error: "Authentication required" }, 401);
  try {
    const url = new URL(req.url);
    const fromValue = url.searchParams.get("from");
    const toValue = url.searchParams.get("to");
    const from = fromValue
      ? new Date(fromValue)
      : new Date(Date.now() - 30 * 86400000);
    const to = toValue ? new Date(toValue) : new Date();
    if (
      !Number.isFinite(from.getTime()) || !Number.isFinite(to.getTime()) ||
      from >= to || to.getTime() - from.getTime() > 5 * 366 * 86400000
    ) {
      return json({ error: "Invalid date range" }, 400);
    }
    const userDb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: auth } } },
    );
    const { data: { user }, error: authError } = await userDb.auth.getUser();
    if (authError || !user) return json({ error: "Invalid session" }, 401);
    const { data, error } = await userDb.rpc("admin_analytics", {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
    });
    if (error) {
      const status = error.code === "P0001" &&
          error.message.includes("Admin access required")
        ? 403
        : 500;
      return json({
        error: status === 403
          ? "Admin access required"
          : "Analytics request failed",
      }, status);
    }
    return json(data);
  } catch {
    return json({ error: "Analytics request failed" }, 500);
  }
});

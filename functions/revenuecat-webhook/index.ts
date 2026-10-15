// Function: revenuecat-webhook
// Purpose: keeps profiles.is_plus in step with the Fun Libs Plus entitlement, so other people see a member's
// gold story cards and profile. RevenueCat calls this on every subscription event.
// Setup: in RevenueCat, Project settings → Integrations → Webhooks, point it at this function's URL and set
// the Authorization header to the same value as the REVENUECAT_WEBHOOK_AUTH secret. Deploy with --no-verify-jwt.
import { createClient } from "npm:@supabase/supabase-js@2.117.2";

const PLUS_ENTITLEMENT = "plus";
// Events after which the member has (or still has) Plus, and the one after which they don't. A cancellation
// only turns renewal off; the subscription runs until the EXPIRATION event.
const GRANTS = new Set(["INITIAL_PURCHASE", "RENEWAL", "UNCANCELLATION", "PRODUCT_CHANGE", "NON_RENEWING_PURCHASE", "TEMPORARY_ENTITLEMENT_GRANT"]);
const REVOKES = new Set(["EXPIRATION"]);

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get("REVENUECAT_WEBHOOK_AUTH");
  if (!secret || req.headers.get("Authorization") !== secret) return new Response("Unauthorized", { status: 401 });

  const event = (await req.json().catch(() => null))?.event;
  const userId: string | undefined = event?.app_user_id;
  const entitlements: string[] = event?.entitlement_ids ?? (event?.entitlement_id ? [event.entitlement_id] : []);
  // Only Plus events, and only real account ids (RevenueCat's anonymous ids start with "$RCAnonymousID").
  if (!userId || userId.startsWith("$") || !entitlements.includes(PLUS_ENTITLEMENT)) return new Response("ok");

  const isPlus = GRANTS.has(event.type) ? true : REVOKES.has(event.type) ? false : null;
  if (isPlus === null) return new Response("ok");

  const admin = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", {
    auth: { persistSession: false },
  });
  const { error } = await admin.from("profiles").update({ is_plus: isPlus }).eq("id", userId);
  if (error) {
    console.error("Couldn't update is_plus", error.message);
    return new Response("error", { status: 500 }); // RevenueCat retries.
  }
  return new Response("ok");
});

import webpush from "web-push";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

let configured = false;
function ensureConfigured() {
  if (configured) return;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";
  if (!publicKey || !privateKey) {
    throw new Error("VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY are not set — push notifications are disabled.");
  }
  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

// Sends a push notification to every device the owner has enabled
// notifications on. Silently skips (no throw) if VAPID keys aren't
// configured yet, so the rest of the app keeps working either way.
export async function sendPushToOwners(payload) {
  try {
    ensureConfigured();
  } catch {
    return { sent: 0, skipped: true };
  }

  const { data: subs, error } = await supabaseAdmin().from("push_subscriptions").select("*");
  if (error || !subs || subs.length === 0) return { sent: 0, skipped: false };

  const body = JSON.stringify(payload);
  const staleIds = [];
  let sent = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          body
        );
        sent += 1;
      } catch (err) {
        // 404/410 = the browser/OS unsubscribed this device — clean it up
        // so we stop trying to push to a dead endpoint every time.
        if (err.statusCode === 404 || err.statusCode === 410) {
          staleIds.push(sub.id);
        }
      }
    })
  );

  if (staleIds.length > 0) {
    await supabaseAdmin().from("push_subscriptions").delete().in("id", staleIds);
  }

  return { sent, skipped: false };
}

import { getStore } from "@netlify/blobs";
import { sendAlertEmail } from "./lib/email.mjs";
import { extractInstagramEvents, isValidVerifyToken, isValidWebhookSignature } from "./lib/instagram.mjs";

const jsonResponse = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { "Content-Type": "application/json; charset=utf-8" },
});

export default async function instagramWebhook(request) {
  const env = process.env;

  if (request.method === "GET") {
    const url = new URL(request.url);
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");

    if (!env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN) {
      return jsonResponse(500, { error: "Webhook verification is not configured." });
    }
    if (mode !== "subscribe" || !isValidVerifyToken(token, env.INSTAGRAM_WEBHOOK_VERIFY_TOKEN) || !challenge) {
      return jsonResponse(403, { error: "Webhook verification failed." });
    }

    return new Response(challenge, { status: 200, headers: { "Content-Type": "text/plain" } });
  }

  if (request.method !== "POST") {
    return new Response("Method not allowed", {
      status: 405,
      headers: { Allow: "GET, POST", "Content-Type": "text/plain" },
    });
  }

  const appSecret = env.META_APP_SECRET;
  if (!appSecret) return jsonResponse(500, { error: "Webhook signature verification is not configured." });
  if (!env.INSTAGRAM_USER_ID) return jsonResponse(500, { error: "The monitored Instagram account ID is not configured." });

  const rawBody = await request.text();
  if (rawBody.length > 1_000_000) return jsonResponse(413, { error: "Webhook payload is too large." });

  if (!isValidWebhookSignature(rawBody, request.headers.get("x-hub-signature-256"), appSecret)) {
    return jsonResponse(401, { error: "Webhook signature is invalid." });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: "Webhook payload is not valid JSON." });
  }

  const events = extractInstagramEvents(payload, env.INSTAGRAM_USER_ID);
  if (events.length === 0) return jsonResponse(200, { received: true, alertsSent: 0 });

  const store = getStore("sbtech-instagram-monitor");
  let alertsSent = 0;

  for (const event of events) {
    const key = `webhook/${event.id}`;
    if (await store.get(key, { type: "json" })) continue;

    await sendAlertEmail({ subject: event.subject, text: event.text, env });
    await store.setJSON(key, { sentAt: new Date().toISOString() });
    alertsSent += 1;
  }

  return jsonResponse(200, { received: true, alertsSent });
}

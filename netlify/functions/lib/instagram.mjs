import { createHash, createHmac, timingSafeEqual } from "node:crypto";

function timingSafeStringEquals(actual, expected) {
  const actualBuffer = Buffer.from(actual || "");
  const expectedBuffer = Buffer.from(expected || "");
  return actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer);
}

export function isValidWebhookSignature(rawBody, signature, appSecret) {
  if (!signature || !appSecret) return false;

  const expected = `sha256=${createHmac("sha256", appSecret).update(rawBody).digest("hex")}`;
  return timingSafeStringEquals(signature, expected);
}

export function isValidVerifyToken(actual, expected) {
  return timingSafeStringEquals(actual, expected);
}

function stableEventId(type, providerId, value) {
  const key = providerId || JSON.stringify(value);
  const hash = createHash("sha256").update(`${type}:${key}`).digest("hex");
  return `${type}:${hash}`;
}

export function extractInstagramEvents(payload, instagramUserId) {
  if (payload?.object !== "instagram" || !Array.isArray(payload.entry)) return [];

  const events = [];

  for (const entry of payload.entry) {
    if (instagramUserId && String(entry.id) !== String(instagramUserId)) continue;

    for (const change of entry.changes || []) {
      if (!["comments", "live_comments", "mentions"].includes(change.field)) continue;

      const values = Array.isArray(change.value) ? change.value : [change.value];
      for (const value of values) {
        if (!value || String(value.from?.id || "") === String(entry.id)) continue;

        const type = change.field === "mentions" ? "mention" : "comment";
        const actor = value.from?.username ? `@${value.from.username}` : "An Instagram user";
        events.push({
          id: stableEventId(type, value.id, value),
          type,
          subject: type === "mention" ? "Instagram mention" : "New Instagram comment",
          text: `${actor} ${type === "mention" ? "mentioned" : "commented on"} your Instagram content. Open Instagram to review it.`,
        });
      }
    }

    for (const messageEvent of entry.messaging || []) {
      const message = messageEvent.message;
      if (!message || message.is_echo || message.is_self || String(messageEvent.sender?.id || "") === String(entry.id)) continue;

      events.push({
        id: stableEventId("message", message.mid, messageEvent),
        type: "message",
        subject: "New Instagram direct message",
        text: "Your Instagram account received a direct message. Open Instagram to read and reply.",
      });
    }
  }

  return events;
}

export function formatInsightsEmail({ account, posts, generatedAt }) {
  const lines = [
    "SBTECH SOLUTION Instagram daily insights",
    `Generated: ${generatedAt}`,
    `Account: @${account.username || "sbtech.solution"}`,
    `Followers: ${account.followers_count ?? "Not available"}`,
    "",
    "Recent post metrics:",
  ];

  if (posts.length === 0) {
    lines.push("No recent posts were returned by Instagram.");
  }

  for (const post of posts) {
    lines.push(
      `- ${post.permalink || post.id}`,
      `  Reach: ${post.metrics.reach ?? "Not available"} | Interactions: ${post.metrics.total_interactions ?? "Not available"} | Likes: ${post.metrics.likes ?? "Not available"} | Comments: ${post.metrics.comments ?? "Not available"}`
    );
  }

  lines.push("", "Instagram may delay or omit insights when data is unavailable.");
  return lines.join("\n");
}

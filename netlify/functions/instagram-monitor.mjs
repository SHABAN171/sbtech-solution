import { getStore } from "@netlify/blobs";
import { sendAlertEmail } from "./lib/email.mjs";
import { formatInsightsEmail } from "./lib/instagram.mjs";

const supportedMetrics = {
  FEED: "reach,likes,comments,saved,shares,total_interactions,views",
  REELS: "reach,likes,comments,saved,shares,total_interactions,views",
  STORY: "reach,views,replies,profile_activity,follows",
};

async function graphRequest(path, accessToken, apiVersion, fetcher) {
  const url = new URL(`https://graph.instagram.com/${apiVersion}/${path}`);
  url.searchParams.set("access_token", accessToken);

  const response = await fetcher(url);
  const payload = await response.json();
  if (!response.ok || payload.error) {
    const code = payload.error?.code || response.status;
    throw new Error(`Instagram Graph API request failed (${code}). Check token validity and granted permissions.`);
  }
  return payload;
}

async function getMediaInsights(media, accessToken, apiVersion, fetcher) {
  const productType = media.media_product_type;
  const metricList = supportedMetrics[productType];

  if (!metricList || media.media_type === "CAROUSEL_ALBUM") return {};

  const url = new URL(`https://graph.instagram.com/${apiVersion}/${media.id}/insights`);
  url.searchParams.set("metric", metricList);
  url.searchParams.set("period", "lifetime");
  url.searchParams.set("access_token", accessToken);

  const response = await fetcher(url);
  const payload = await response.json();
  if (!response.ok || payload.error) {
    const code = payload.error?.code || response.status;
    throw new Error(`Instagram media insights request failed (${code}). Check insights permission and media type.`);
  }

  return Object.fromEntries((payload.data || []).map((metric) => [
    metric.name,
    metric.values?.at(-1)?.value ?? metric.value,
  ]));
}

export async function runInstagramMonitor({
  env = process.env,
  store,
  fetcher = fetch,
  sendEmail = sendAlertEmail,
  clock = () => new Date(),
}) {
  const required = ["INSTAGRAM_ACCESS_TOKEN", "INSTAGRAM_USER_ID"];
  const missing = required.filter((name) => !env[name]);
  if (missing.length) throw new Error(`Missing Instagram configuration: ${missing.join(", ")}`);

  const apiVersion = env.META_GRAPH_API_VERSION || "v27.0";
  const account = await graphRequest(
    `${encodeURIComponent(env.INSTAGRAM_USER_ID)}?fields=user_id,username,followers_count`,
    env.INSTAGRAM_ACCESS_TOKEN,
    apiVersion,
    fetcher
  );
  const mediaResponse = await graphRequest(
    `${encodeURIComponent(env.INSTAGRAM_USER_ID)}/media?fields=id,media_type,media_product_type,permalink,timestamp&limit=50`,
    env.INSTAGRAM_ACCESS_TOKEN,
    apiVersion,
    fetcher
  );
  const media = mediaResponse.data || [];
  const currentIds = media.map((item) => item.id);
  const previous = await store.get("poll-snapshot", { type: "json" });
  const knownIds = new Set(previous?.mediaIds || []);

  if (previous) {
    for (const item of media) {
      if (knownIds.has(item.id)) continue;
      const newPostKey = `new-post/${encodeURIComponent(item.id)}`;
      if (await store.get(newPostKey, { type: "json" })) continue;

      await sendEmail({
        subject: "New post on SBTECH SOLUTION Instagram",
        text: `A new post was published on @${account.username || "sbtech.solution"}.\n${item.permalink || `Instagram media ID: ${item.id}`}\nPublished: ${item.timestamp || "Time not available"}`,
        env,
      });
      await store.setJSON(newPostKey, { sentAt: new Date().toISOString() });
    }
  }

  const insightsPosts = [];
  for (const item of media.slice(0, 5)) {
    insightsPosts.push({
      id: item.id,
      permalink: item.permalink,
      metrics: await getMediaInsights(item, env.INSTAGRAM_ACCESS_TOKEN, apiVersion, fetcher),
    });
  }

  const now = clock();
  const utcDate = now.toISOString().slice(0, 10);
  const digestHour = Number(env.DAILY_DIGEST_UTC_HOUR || 6);
  if (!Number.isInteger(digestHour) || digestHour < 0 || digestHour > 23) {
    throw new Error("DAILY_DIGEST_UTC_HOUR must be an integer from 0 to 23.");
  }
  const lastDigestDate = await store.get("last-digest-date", { type: "text" });

  if (now.getUTCHours() >= digestHour && lastDigestDate !== utcDate) {
    await sendEmail({
      subject: "SBTECH SOLUTION Instagram daily insights",
      text: formatInsightsEmail({
        account,
        posts: insightsPosts,
        generatedAt: `${utcDate} ${String(digestHour).padStart(2, "0")}:00 UTC`,
      }),
      env,
    });
    await store.set("last-digest-date", utcDate);
  }

  await store.setJSON("poll-snapshot", {
    mediaIds: currentIds,
    updatedAt: now.toISOString(),
  });

  return { checkedMedia: media.length, insightsMedia: insightsPosts.length };
}

export default async function instagramMonitor() {
  const store = getStore("sbtech-instagram-monitor");
  const result = await runInstagramMonitor({ store });
  console.log("Instagram monitor completed.", result);
  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export const config = { schedule: "0 * * * *" };

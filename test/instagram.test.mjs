import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import {
  extractInstagramEvents,
  isValidVerifyToken,
  isValidWebhookSignature,
} from "../netlify/functions/lib/instagram.mjs";
import { runInstagramMonitor } from "../netlify/functions/instagram-monitor.mjs";

test("validates webhook signatures and verification tokens", () => {
  const body = '{"object":"instagram","entry":[]}';
  const secret = "test-app-secret";
  const signature = `sha256=${createHmac("sha256", secret).update(body).digest("hex")}`;

  assert.equal(isValidWebhookSignature(body, signature, secret), true);
  assert.equal(isValidWebhookSignature(body, `${signature}x`, secret), false);
  assert.equal(isValidWebhookSignature(body, signature, ""), false);
  assert.equal(isValidVerifyToken("verify-me", "verify-me"), true);
  assert.equal(isValidVerifyToken("verify-me", "different"), false);
});

test("normalizes relevant events only for the configured account without including message text", () => {
  const payload = {
    object: "instagram",
    entry: [
      {
        id: "account-1",
        changes: [
          { field: "comments", value: { id: "comment-1", from: { id: "person-1", username: "visitor" }, text: "private comment" } },
          { field: "mentions", value: { id: "mention-1", from: { id: "person-2", username: "friend" }, text: "private mention" } },
          { field: "comments", value: { id: "own-comment", from: { id: "account-1" } } },
        ],
        messaging: [
          { sender: { id: "person-3" }, message: { mid: "message-1", text: "private DM" } },
          { sender: { id: "person-4" }, message: { mid: "self-test-1", text: "test message", is_self: true } },
          { sender: { id: "account-1" }, message: { mid: "echo-1", is_echo: true, text: "outgoing DM" } },
        ],
      },
      {
        id: "other-account",
        changes: [{ field: "comments", value: { id: "other-comment", from: { id: "person-4" } } }],
      },
    ],
  };

  const events = extractInstagramEvents(payload, "account-1");

  assert.deepEqual(events.map(({ type }) => type), ["comment", "mention", "message"]);
  assert.ok(events.every(({ text }) => !text.includes("private")));
});

test("alerts once for a newly published post and does not alert for it again", async () => {
  const values = new Map();
  const store = {
    async get(key, options) {
      const value = values.get(key);
      return options?.type === "text" && value !== undefined ? String(value) : value;
    },
    async set(key, value) {
      values.set(key, value);
    },
    async setJSON(key, value) {
      values.set(key, value);
    },
  };
  let publishedMedia = [{ id: "media-1", media_type: "IMAGE", media_product_type: "FEED", permalink: "https://instagram.com/p/example/" }];
  const fetcher = async (input) => {
    const url = new URL(input);
    if (url.pathname.endsWith("/media")) return response({ data: publishedMedia });
    if (url.pathname.endsWith("/insights")) return response({ data: [] });
    return response({ user_id: "account-1", username: "sbtech.solution", followers_count: 10 });
  };
  const alerts = [];
  const options = {
    env: { INSTAGRAM_ACCESS_TOKEN: "token", INSTAGRAM_USER_ID: "account-1" },
    store,
    fetcher,
    sendEmail: async (email) => alerts.push(email),
    clock: () => new Date("2026-12-29T05:30:00.000Z"),
  };

  await runInstagramMonitor(options);
  publishedMedia = [
    { id: "media-2", media_type: "IMAGE", media_product_type: "FEED", permalink: "https://instagram.com/p/new/" },
    ...publishedMedia,
  ];
  await runInstagramMonitor(options);
  await runInstagramMonitor(options);

  assert.equal(alerts.length, 1);
  assert.match(alerts[0].text, /https:\/\/instagram\.com\/p\/new\//);
});

test("sends the daily digest after its UTC hour even if an earlier scheduled run was delayed", async () => {
  const values = new Map([
    ["poll-snapshot", { mediaIds: ["media-1"] }],
  ]);
  const store = {
    async get(key, options) {
      const value = values.get(key);
      return options?.type === "text" && value !== undefined ? String(value) : value;
    },
    async set(key, value) {
      values.set(key, value);
    },
    async setJSON(key, value) {
      values.set(key, value);
    },
  };
  const alerts = [];
  const options = {
    env: { INSTAGRAM_ACCESS_TOKEN: "token", INSTAGRAM_USER_ID: "account-1" },
    store,
    fetcher: async (input) => {
      const url = new URL(input);
      if (url.pathname.endsWith("/media")) return response({ data: [] });
      return response({ user_id: "account-1", username: "sbtech.solution", followers_count: 10 });
    },
    sendEmail: async (email) => alerts.push(email),
    clock: () => new Date("2026-12-29T08:17:00.000Z"),
  };

  await runInstagramMonitor(options);
  await runInstagramMonitor(options);

  assert.equal(alerts.length, 1);
  assert.equal(alerts[0].subject, "SBTECH SOLUTION Instagram daily insights");
  assert.equal(values.get("last-digest-date"), "2026-12-29");
});

test("rejects an invalid daily digest hour", async () => {
  const store = {
    async get() { return { mediaIds: [] }; },
    async set() {},
    async setJSON() {},
  };
  const fetcher = async (input) => {
    const url = new URL(input);
    return url.pathname.endsWith("/media") ? response({ data: [] }) : response({ username: "sbtech.solution" });
  };

  await assert.rejects(
    runInstagramMonitor({
      env: {
        INSTAGRAM_ACCESS_TOKEN: "token",
        INSTAGRAM_USER_ID: "account-1",
        DAILY_DIGEST_UTC_HOUR: "24",
      },
      store,
      fetcher,
    }),
    /DAILY_DIGEST_UTC_HOUR must be an integer from 0 to 23/,
  );
});

function response(payload) {
  return { ok: true, async json() { return payload; } };
}

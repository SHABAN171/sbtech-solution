export async function sendAlertEmail({ env = process.env, subject, text, fetcher = fetch }) {
  const required = ["RESEND_API_KEY", "ALERT_EMAIL_FROM", "ALERT_EMAIL_TO"];
  const missing = required.filter((name) => !env[name]);
  if (missing.length) {
    throw new Error(`Missing email configuration: ${missing.join(", ")}`);
  }

  const response = await fetcher("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.ALERT_EMAIL_FROM,
      to: [env.ALERT_EMAIL_TO],
      subject,
      text,
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider rejected the alert (${response.status}). Check the Resend response and sender configuration.`);
  }
}

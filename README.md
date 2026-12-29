# SBTECH SOLUTION

A responsive, bilingual personal technology brand website for Shabani Hussein Ndekupe, presented under the name SBTECH SOLUTION. The website itself is built with plain HTML, CSS, and JavaScript. The optional Instagram monitor uses Netlify Functions and the dependency listed in `package.json`.

## Preview locally

Open `index.html` directly in a browser, or start a local static server from the project directory:

```powershell
py -m http.server 8000
```

Then visit `http://localhost:8000`. If the `py` launcher is unavailable, use `python -m http.server 8000`.

## Deploy

The repository includes `netlify.toml` for Netlify deployment.

1. Push the repository to GitHub.
2. In Netlify, choose **Add new project** and import the repository.
3. Keep the publish directory as `.` and do not add a build command.
4. Add your production domain in Netlify if you have one.

Contact is handled directly through WhatsApp. The contact button opens a chat with `+255 696 533 328` and prepares a message in the currently selected language; the visitor reviews and sends it in WhatsApp. This works from both a local preview and the deployed site.

The floating support panel links to the SBTECH SOLUTION AI assistant in ChatGPT, website guides, WhatsApp, and phone support. The AI assistant opens on ChatGPT rather than running inside this website; visitors may need to sign in to ChatGPT.

## Instagram monitoring

The Netlify Functions in `netlify/functions/` provide email alerts for Instagram comments, supported mention notifications, and direct messages; hourly new-post checks; and a daily insights email. Alerts omit comment and message contents. New-post and insights checks start after the first scheduled run establishes a baseline. This integration is not active until the Meta and Netlify configuration below is complete.

### Configure the integrations

1. Use an Instagram Business account and create/configure a Meta developer app for the Instagram API with Instagram Login. Connect the account and grant `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`, and `instagram_business_manage_insights` as needed. Meta’s setup can change; follow its [Instagram API with Instagram Login guide](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login).
2. In the Meta app’s Webhooks settings, configure this callback URL after deploying the site: `https://sbtechsolution.netlify.app/.netlify/functions/instagram-webhook`. Enter the same random verification token that you will configure as `INSTAGRAM_WEBHOOK_VERIFY_TOKEN`. Subscribe to the `comments` and `messages` fields; comments notifications include supported mention events according to Meta’s webhook field documentation. Then subscribe the connected Instagram account to those fields using Meta’s documented `/{ig-user-id}/subscribed_apps` API operation (`subscribed_fields=comments,messages`). Both the app-level webhook subscription and account-level subscription are needed.
3. Create a [Resend](https://resend.com/) account, verify a sender address, and create an API key. The sender must be permitted by that Resend account.
4. In Netlify, set the following under **Site configuration → Environment variables**. Do not put access tokens, app secrets, or the verification token in source files or commit them.

| Variable | Value |
| --- | --- |
| `INSTAGRAM_ACCESS_TOKEN` | Long-lived token granted to the connected Instagram account |
| `INSTAGRAM_USER_ID` | Numeric Instagram professional-account ID |
| `INSTAGRAM_WEBHOOK_VERIFY_TOKEN` | Random private string used only for the webhook verification handshake |
| `META_APP_SECRET` | App secret from the Meta developer app; used to verify webhook signatures |
| `RESEND_API_KEY` | Resend API key |
| `ALERT_EMAIL_FROM` | Verified sender, for example `SBTECH SOLUTION <alerts@your-verified-domain>` |
| `ALERT_EMAIL_TO` | Email address where you want alerts |

`ALERT_EMAIL_TO` is also displayed as the public contact address on this site, so `netlify.toml` excludes only that variable from Netlify's secret scan. Other credentials remain subject to secret scanning; do not add them to public page content.

`META_GRAPH_API_VERSION` is optional (defaults to `v27.0`), as is `DAILY_DIGEST_UTC_HOUR` (defaults to `6`, or 09:00 East Africa Time). Keep the Meta access token current: Meta long-lived tokens expire and must be rotated according to Meta’s current token guidance. After setting or changing environment variables, redeploy the site.

The scheduled function runs hourly. It establishes a baseline on its first successful run, then checks the latest 50 media items for new posts and sends the insights digest once daily at or after the configured UTC hour, so a delayed schedule run does not skip that day's digest. The digest includes follower count and metrics for up to five recent eligible posts. Webhook alerts require the Meta app to be configured and subscribed to the connected account. Check Netlify function logs and Meta’s webhook test tool when diagnosing setup. WhatsApp alerts are not implemented; email is the current notification channel.

### Run the focused tests

```powershell
npm install
npm test
```

## Search engine indexing

The public site URL is `https://sbtechsolution.netlify.app/`. The page includes a canonical URL and Person structured data; `robots.txt` allows crawling and points to `sitemap.xml`.

To request indexing, verify the site in [Google Search Console](https://search.google.com/search-console/about) and submit `https://sbtechsolution.netlify.app/sitemap.xml` under **Sitemaps**. You can also add the site to [Bing Webmaster Tools](https://www.bing.com/webmasters/about) and submit the same sitemap. These steps request discovery but do not guarantee indexing or a particular search ranking; indexing can take time.

## Before launch

- Confirm Instagram, WhatsApp, phone, and GitHub links before publishing.
- Add the production domain and a share-image URL to the Open Graph metadata when those are available.
- The roadmap is aspirational. Its entries are explicitly presented as future directions, not live features.

## Current scope

- Personal technology profile with English and Kiswahili content.
- Professional services, technology insights, and clearly labeled future project ideas.
- Direct WhatsApp contact with English and Kiswahili prefilled messages.
- Dark and light appearance themes with the visitor's preference saved in their browser.
- Bilingual support panel with an external link to SBTECH SOLUTION AI in ChatGPT.
- Five selected GitHub project cards with direct repository links and technology labels.
- Profile links and the bilingual support panel.
- Search metadata, Person structured data, and an SVG favicon.

The site represents an individual expert's personal brand; it is not a company website. Contact messages are sent by the visitor through WhatsApp and are not submitted to or stored by this website. User accounts, an administration dashboard, and payments are not included and require additional backend services. The optional Instagram monitor is a separate serverless workflow and only operates after its integrations are configured.

## Bilingual content

Text that should switch languages uses matching `data-en` and `data-sw` attributes in `index.html`. Keep both translations in sync when changing visible copy.

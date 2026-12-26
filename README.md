# SBTECH SOLUTION

A responsive, bilingual personal technology brand website for Shabani Hussein Ndekupe, presented under the name SBTECH SOLUTION. The site is built with plain HTML, CSS, and JavaScript and does not require a build step or package installation.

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
- Bilingual support panel with an external link to SBTECH SOLUTION AI in ChatGPT.
- Five selected GitHub project cards with direct repository links and technology labels.
- Profile links and the bilingual support panel.
- Search metadata, Person structured data, and an SVG favicon.

The site represents an individual expert's personal brand; it is not a company website. Contact messages are sent by the visitor through WhatsApp and are not submitted to or stored by this website. User accounts, an administration dashboard, payments, and custom data workflows are not included and require additional backend services.

## Bilingual content

Text that should switch languages uses matching `data-en` and `data-sw` attributes in `index.html`. Keep both translations in sync when changing visible copy.

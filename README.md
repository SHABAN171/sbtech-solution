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
4. Add your production domain in Netlify.
5. In Netlify **Forms**, enable notifications and select `shabanindekupe@gmail.com` under **Project notifications**.

On a deployed Netlify site, the inquiry form uses Netlify Forms, stores submissions in Netlify, and redirects to `thanks.html` after a successful submission. When opened from a local file or local preview server, it instead prepares the inquiry in the visitor's email app because Netlify Forms cannot receive local submissions.

## Before launch

- Configure Netlify email notifications for `shabanindekupe@gmail.com` to receive submissions.
- Confirm Instagram, WhatsApp, phone, and GitHub links before publishing.
- Add the production domain and a share-image URL to the Open Graph metadata when those are available.
- The roadmap is aspirational. Its entries are explicitly presented as future directions, not live features.

## Current scope

- Personal technology profile with English and Kiswahili content.
- Professional services, technology insights, and clearly labeled future project ideas.
- Netlify inquiry form with honeypot spam protection and submission confirmation page.
- Project portfolio cards and profile/contact links.
- Search metadata, Person structured data, and an SVG favicon.

The site represents an individual expert's personal brand; it is not a company website. Netlify Forms provides inquiry storage and optional email notifications. User accounts, an administration dashboard, payments, and custom data workflows are not included and require additional backend services.

## Bilingual content

Text that should switch languages uses matching `data-en` and `data-sw` attributes in `index.html`. Keep both translations in sync when changing visible copy.

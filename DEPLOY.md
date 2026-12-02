# Deploy the demo to Render

**Live:** <https://lebanon-business-demos.onrender.com>

One static site serves all fifteen homepages plus the portfolio hub:

- Hub: `https://<service>.onrender.com/`
- A business: `https://<service>.onrender.com/nizar-beauty-lounge/`

Everything is plain HTML, CSS, JS and JPGs, so there is no build step and no server to keep awake. Static sites on Render's free plan include HTTPS and a global CDN.

## 1. Push the folder to GitHub

This folder is already a Git repository pointing at `https://github.com/sasad124/MatrixLeb`.

```powershell
cd "E:\NEW BUSINESS\demos"
git add -A
git commit -m "Rebuild 15 homepages and portfolio hub"
git push origin main
```

The first push opens a GitHub sign-in window. Sign in once and the credential manager stores it.

## 2. Create the static site

1. Sign in at <https://dashboard.render.com>.
2. **New +** → **Static Site**.
3. Choose **Public Git repository** and enter `https://github.com/sasad124/MatrixLeb`.
4. Branch: `main`. Name: `lebanon-business-demos` (this becomes part of the URL).
5. Build command: leave empty.
6. Publish directory: `.`
7. **Create Static Site**.

The first deploy takes about a minute. When it finishes, Render shows the live URL.

## 3. Point the pages at the real URL

Canonical links and Open Graph URLs are left out until a site address exists. Once the URL is known, rebuild with it and push — Render redeploys automatically:

```powershell
cd "E:\NEW BUSINESS"
$env:SITE_URL = "https://lebanon-business-demos.onrender.com"
node scripts/build-homepages.mjs
cd demos
git add -A
git commit -m "Set canonical URLs to the deployed site"
git push origin main
```

`SITE_URL` applies to canonical links, `og:url`, `og:image` and the structured data on each page. Without it the pages are still valid, just without a canonical address.

## Blueprint alternative

`render.yaml` in this folder describes the same static site. If you connect the repository to Render as a **Blueprint**, Render reads that file and creates the service without any form filling:

```yaml
services:
  - type: web
    name: lebanon-business-demos
    runtime: static
    buildCommand: echo "no build step"
    staticPublishPath: .
```

The Blueprint route requires installing the Render GitHub App on the repository. The public-repository route in step 2 does not.

## Custom domain

Render serves the site on the `onrender.com` address for free. A custom domain is also free to attach; only the domain registration costs money (about $10–15 a year). Add it under **Settings** → **Custom Domains**, then create the CNAME record Render shows at your registrar.

## What is intentionally not public-facing yet

- Every page carries `<meta name="robots" content="noindex, nofollow">`. The demos contain invented reviews, opening hours and email addresses, and they should not be indexed under a real business's name before the owner approves them. Remove that tag per page once a business signs off.
- The booking form has no backend. It validates on the client and hands off to WhatsApp; nothing is stored or emailed. See `README.md`.
- Phone numbers, names and areas come from the lead list. Reviews, prices, hours and emails are illustrative.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `/nizar-beauty-lounge/` returns 404 | Publish directory is not `.` |
| Images are broken, HTML is fine | The JPGs were not committed (check `git status`) |
| Old content after a push | Wait for the deploy to finish, then hard-refresh |
| Page loads without its fonts | Google Fonts blocked on the network; the fallback stack still applies |

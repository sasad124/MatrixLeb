# Lebanon Business Homepages

Live demo: <https://lebanon-business-demos.onrender.com>

A demo collection of fifteen one-page homepages for local businesses across Lebanon. Each page has its own palette, typography and photography, while sharing one layout system: hero, six services, an approach section, booking request form, five reviews, contact details and jump links.

## Structure

```
demos/
  index.html                 portfolio directory
  favicon.svg
  render.yaml
  <business-slug>/
    index.html               generated homepage
    home.css                 generated homepage styles
    home.js                  menu, scrollspy, reveal and booking flow
    assets/
      home-hero.jpg
      home-detail-1.jpg
      home-detail-2.jpg
      favicon.svg
    about.html               existing inner pages, kept for depth
    services.html
    menu.html
    gallery.html
    contact.html
    styles.css
    script.js
```

## Rebuild

From `E:\NEW BUSINESS`:

```powershell
node scripts/build-homepages.mjs
node scripts/verify-homepages.mjs
```

All homepage copy, services, reviews, opening hours and palettes live in `scripts/homepage-data.mjs`. The shared CSS and browser behaviour are generated from `scripts/home-css.mjs` and `scripts/home-js.mjs`.

Before building a deployed copy, set the site address so canonical and social URLs are correct:

```powershell
$env:SITE_URL = "https://your-demo.onrender.com"
node scripts/build-homepages.mjs
```

See `DEPLOY.md` for publishing to Render.

## Preview locally

```powershell
node scripts/serve-demos.mjs
```

Then open <http://127.0.0.1:4173/>. The server is for local preview only.

## Booking form

The form validates on the client, then prepares a pre-filled WhatsApp message for the business. It does not store or send data to a backend, and an appointment is not confirmed until the business replies. A telephone number is shown as a fallback when JavaScript is unavailable.

## Demo notes

- Business names, areas and phone numbers come from the supplied public lead list.
- Email addresses, opening hours, prices and reviews are illustrative for this demo. Replace them with confirmed details before any commercial use.
- Photography is sourced from Unsplash and stored locally under each business folder.
- The inner pages (`about`, `services`, `menu`, `gallery`, `contact`) are the earlier demo pages and may use different section layouts from the new homepage.

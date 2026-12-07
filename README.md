# MBS World Sri Lanka — website

The website for **mbsworld.lk**. It is a fast, multi-page static site that search engines can read. Each page and video has its own address, title, description and Google structured data.

## Updating the site

All content lives in **`content/site.js`**:

- **Add a YouTube video:** copy an existing block in `videos`, then change `id` (the part after `v=` in the YouTube link), `slug`, `title`, `category`, `date` and `description`. Put the newest video first.
- **Add a show (series):** add it to `shows`, then set `show` on each of its videos to the show's exact title.
- **TV schedule:** edit `schedule.items` (Sri Lanka time). Set `sample: false` once the times are real.
- **Add TikTok videos:** paste links into `shorts`. The Shorts page and menu link appear on their own.
- **Social links, phone, email, WhatsApp:** edit the `site` section. Empty values are hidden.

Then commit and push to `main`. GitHub Actions builds the site and publishes it to GitHub Pages in about a minute.

## Working locally

Needs Node.js 18 or newer. There are no packages to install.

```
npm run dev      # build, then preview at http://localhost:5173
npm run build    # build only, into dist/
```

## What's inside

| Path | What it is |
|---|---|
| `content/site.js` | All site content: videos, links, contact details |
| `build.mjs` | Turns the content into HTML pages in `dist/` |
| `static/assets/` | Styles, script, logo and icons |
| `serve.mjs` | Local preview server |
| `.github/workflows/deploy.yml` | Builds and publishes on every push to `main` |

## Pages

`/` · `/live/` (Live & Catch Up) · `/videos/` · `/videos/<slug>/` (one per video) · `/shows/` · `/shows/<slug>/` (one per series) · `/shorts/` (once TikTok videos are added) · `/entrepreneurs/` · `/about/` · `/contact/` · `404.html`

## SEO built in

- A unique title, description and canonical link on every page
- Open Graph and Twitter cards for good link previews
- Google structured data (JSON-LD): Organization, WebSite, VideoObject, BreadcrumbList, CollectionPage, AboutPage, ContactPage
- `sitemap.xml` and `robots.txt` created on every build
- Real HTML content with no JavaScript needed to read it; video players load only when clicked, so pages stay fast

After the first deploy, add the site in [Google Search Console](https://search.google.com/search-console) and submit `https://mbsworld.lk/sitemap.xml`.

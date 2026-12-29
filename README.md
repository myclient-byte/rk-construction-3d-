# RK Group of Company website

Astro static site. Blue and orange, 13 pages, with a scroll-driven 3D route on the home page.

## Run it

    npm install
    npm run dev                                   # http://localhost:4321
    SITE_URL=https://your-domain npm run build    # output in dist/

`SITE_URL` adds canonical links, the sitemap and full social-share image links. Set it before going live.

On Windows PowerShell: `$env:SITE_URL="https://your-domain"; npm run build`

## Deploy

- Vercel: import the folder, framework preset Astro, add `SITE_URL` as an environment variable.
- Cloudflare Pages: build command `npm run build`, output `dist`, add `SITE_URL`.
- Hostinger or any other host: upload the contents of `dist/` to `public_html`.

## Edit

| What | Where |
| --- | --- |
| Phones, email, address, WhatsApp number | `src/data/site.ts` |
| Services, scope lists, clients, leadership text | `src/data/site.ts` |
| Colours, buttons, header, footer styles | `src/styles/global.css` |
| Home page stops and wording | `src/components/Route.astro` |
| 3D models and camera positions | `src/world/` |

Set `whatsapp: ''` in `site.ts` to remove every WhatsApp button.

## How the 3D behaves

Every stop has a pre-rendered still, so the page is complete before any 3D loads. The live view starts on the first
scroll, touch or mouse move. Devices with reduced motion, data saver, very little memory or no graphics chip keep the
stills. On slower phones the view lowers its own resolution to stay smooth. Add `?gl` to the home page address to force it.

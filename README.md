# Younes Bouskour — Portfolio

Bilingual (French / English) static portfolio with a downloadable one-page CV.
No framework, no build step for the site itself: plain HTML, CSS and a small vanilla JavaScript file.

- French (default): `/` → `index.html`
- English: `/en/` → `en/index.html`
- CV (PDF): `cv/Younes-Bouskour-CV.pdf` (FR) and `cv/Younes-Bouskour-CV-EN.pdf` (EN)

## Folder structure

```
portfolio/
├── index.html                 French page
├── en/index.html              English page
├── 404.html                   Not-found page (served automatically by Vercel)
├── assets/
│   ├── css/styles.css         All styles (design tokens, light/dark theme, responsive rules)
│   ├── js/theme-init.js       Applies the saved theme before first paint
│   ├── js/main.js             Menu, theme, scroll-spy, copy e-mail, lightbox and visual effects
│   └── img/                   Portrait, project screenshots, social images, icons,
│                              tech-logos.svg (technology logos, Simple Icons, CC0)
├── cv/
│   ├── Younes-Bouskour-CV.pdf     Generated — do not edit by hand
│   ├── Younes-Bouskour-CV-EN.pdf  Generated — do not edit by hand
│   └── source/                    CV sources: cv-fr.html, cv-en.html, cv.css, photo.jpg
├── tools/
│   ├── build.py               Regenerates CV PDFs, social images and favicons
│   ├── og.html, icon.html     Templates used by build.py
├── favicon.ico, site.webmanifest, robots.txt, sitemap.xml
├── vercel.json                Security headers (CSP, etc.) and image caching
├── .vercelignore              Keeps sources/tools out of the deployed site
└── _old/                      Previous version of the portfolio (kept for reference, not deployed)
```

## Run locally

Any static server works. From this folder:

```bash
python -m http.server 5173
```

Then open http://localhost:5173 (French) and http://localhost:5173/en/ (English).
Opening `index.html` directly from the file system also works, but the language links point to
folders, so a local server gives the real behaviour.

## Update the content

1. **Website text** — edit `index.html` (FR) **and** `en/index.html` (EN). Both pages have the same
   structure, section by section, so each change is made in two places.
2. **CV** — edit `cv/source/cv-fr.html` and `cv/source/cv-en.html`, then regenerate the PDFs (below).
   Keep the CV to one page: the build prints the page count.
3. **Photo** — replace `assets/img/younes-bouskour.webp` / `.jpg` (4:5 ratio, 720×900) and
   `cv/source/photo.jpg` (square, 400×400).

## Regenerate the CV PDFs, social images and icons

Requires Python 3 with Playwright, pypdf and Pillow, plus Google Chrome (or Playwright's Chromium):

```bash
pip install playwright pypdf pillow
python tools/build.py
```

The script renders the CV HTML to A4 PDFs with real, selectable text (ATS-friendly), embeds fonts,
sets the PDF title/author/language metadata, and regenerates `assets/img/og-*.png` and the icons.
An internet connection is needed during the build (fonts are loaded from Google Fonts / jsDelivr).

## Deploy (Vercel)

The site is designed for the existing Vercel project at **https://younes-bouskour.vercel.app**,
which is connected to the GitHub repository `bouskouryounes-rgb/Younes-Bouskour`.

1. In that repository, delete the old files (`index.html`, `style.css`, `script.js`, `image.png`,
   `devlogo.png`, `profile.jpg.png`, `.vscode/`).
2. Copy the contents of this folder into the repository (the `.vercelignore` file keeps `_old/`,
   `tools/`, `cv/source/` and this README out of the published site).
3. Commit and push — Vercel redeploys automatically. No build command and no output directory are
   needed (Framework preset: **Other**).

Alternative without GitHub: `npm i -g vercel`, then run `vercel --prod` from this folder.

### If the site moves to another domain

Replace `https://younes-bouskour.vercel.app` in:
`index.html` and `en/index.html` (canonical, hreflang, Open Graph, JSON-LD), `sitemap.xml`,
`robots.txt`, `cv/source/cv-fr.html`, `cv/source/cv-en.html` and `tools/og.html` — then run
`python tools/build.py` again.

## Visual effects

Reading-progress bar, hero dot grid with a drifting glow and cursor spotlight, rotating specialty
in the title, animated ring around the portrait, technology logo marquee, "Younes.php" code card
typed line by line, count-up project figures, words rising into section titles, self-drawing
timeline, cursor spotlight on cards and a 3D tilt on the project screenshot.

All of them are decorative and safe to remove: content is readable without JavaScript, pointer
effects only run with a mouse or trackpad, everything stops when the visitor's system asks for
reduced motion, and the **Pause** button (next to the technologies strip) freezes all animation.

## Quality checks performed

- Tested at 375, 768, 1024 and 1440 px wide, light and dark themes, French and English:
  no horizontal scrolling, no console errors, no failed requests.
- axe-core accessibility audit (WCAG 2.1 A/AA + best practices): 0 violations on both pages,
  both themes.
- One `h1` per page, ordered headings, no duplicate IDs, every image has alt text, all internal
  and external links return HTTP 200.
- Keyboard: skip link, visible focus, menu closes with Escape, lightbox supports ←/→/Escape and
  returns focus to the thumbnail that opened it. Animations are disabled when the visitor
  prefers reduced motion; all content is visible without JavaScript.

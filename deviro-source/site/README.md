# Deviro · An ABH Group Company

Portfolio and showcase hub for property developers in Cyprus. It links to three live showcases:

| Showcase | Live link |
|---|---|
| Villa Elaia | https://abdulla-abuhani.github.io/Villa-Elaia/ |
| Kato Business Hub | https://abdulla-abuhani.github.io/Kato-Business-Hub/ |
| Kato Studio & Loft | https://abdulla-abuhani.github.io/Kato-Studio-Loft/ |

This is a static site with no build step on GitHub. All paths are relative, so it works at `https://USERNAME.github.io/REPO/`, at `https://USERNAME.github.io/`, and on a custom domain.

```
index.html          the whole site, pre-rendered (readable even without JavaScript)
.nojekyll           tells GitHub Pages to serve files as-is
README.md
assets/app.js       interactivity (React, compiled; no in-browser Babel)
assets/boot.js      shows errors on screen instead of a blank page
assets/app.css
assets/favicon.svg
assets/og-image.jpg link preview image (1200 × 630)
assets/fonts/       Cardo + DM Sans (self-hosted)
assets/img/projects/villa-elaia/*.webp
assets/img/projects/kato-business-hub/*.webp
assets/img/projects/kato-studio-loft/*.webp
```

## Publish on GitHub Pages (upload to the repository root)

1. **Create the repository.** On GitHub, click **New repository**.
   - Name it `Deviro`: the site will be at `https://abdulla-abuhani.github.io/Deviro/`.
   - Or name it `abdulla-abuhani.github.io` to use `https://abdulla-abuhani.github.io/` itself.

   Make it **Public** and leave "Add a README" **unticked**. Click **Create repository**.
2. **Show hidden files on your computer**, so `.nojekyll` gets uploaded too:
   - Mac Finder: press **Cmd + Shift + .**
   - Windows File Explorer: **View → Show → Hidden items**
3. **Upload the files.** On the new repository page, click **uploading an existing file**. Open this folder and select **everything inside it**: `assets`, `index.html`, `README.md` and `.nojekyll`. Drag them into the browser window. Select the folder's contents, not the folder itself, or the site ends up one level too deep.
4. Wait until every file is listed, including `assets/...`, then click **Commit changes** (branch `main`).
5. **Check `.nojekyll` is there** in the file list. If it is missing, click **Add file → Create new file**, name it `.nojekyll`, leave it empty and click **Commit changes**.
6. **Turn on Pages.** Go to **Settings → Pages → Build and deployment**. Set **Source** to **Deploy from a branch**, **Branch** to **main** and the folder to **/ (root)**, then click **Save**.
7. **Wait for the deploy.** Open the **Actions** tab and wait for **pages build and deployment** to show a green tick (usually 1–2 minutes). Then open the address shown at the top of **Settings → Pages**.
8. When it's offered, tick **Enforce HTTPS** in **Settings → Pages**.
9. **Link previews (WhatsApp, LinkedIn, email):** edit `index.html` and change
   `<meta property="og:image" content="assets/og-image.jpg">` to the full address, for example
   `https://abdulla-abuhani.github.io/Deviro/assets/og-image.jpg`.

**Updating later:** upload the changed files to the same paths and commit. Pages redeploys on its own. Each `index.html` build gives `app.js`/`app.css` a new `?v=` value, so browsers don't keep stale copies.

## Security & privacy

- A **Content Security Policy** `<meta>` tag in `index.html` allows scripts, styles, fonts and images only from this site (`'self'`):
  - Inline styles are allowed, but there are no inline scripts, `eval`, third-party scripts, fonts, analytics or cookies.
  - `form-action 'none'` and `connect-src 'self'` stop any data being sent from the page.
- Every external link opens in a new tab with `rel="noopener noreferrer"`.
- **Enquiries:** the form opens the visitor's own email app (`mailto:`). They must first tick a box confirming they've read the privacy notice.
- **Privacy notice:** in the Contact section (`#privacy`). It covers GDPR (EU) 2016/679 and Cyprus Law 125(I)/2018, the controller, lawful basis, GitHub Pages hosting, retention, data subject rights and the Cyprus Commissioner for Personal Data Protection.
  - Review the retention period ("deleted within 12 months") before going live.
  - This is not legal advice.

## Mobile

- `viewport-fit=cover`, with safe-area padding for the notch and home bar.
- Full-height areas use `100dvh`, with a `100vh` fallback.
- No horizontal overflow at 390 × 664 (tested).
- Supports Safari / iOS 14.5+, Android Chrome, and desktop browsers.

## Troubleshooting (browser DevTools)

- **Console: "Refused to load … Content Security Policy":** you added something from another site. Host the file in `assets/` instead, or add its origin to the CSP `<meta>` in `index.html`.
- **Network: 404 on an image or `assets/...`:** a file is missing or misnamed. GitHub Pages is case-sensitive.
- **The site shows but nothing is clickable:** `assets/app.js` didn't load. A panel at the bottom of the page shows the error and stack trace.
- **Opened by double-clicking `index.html`:** everything works, but Chrome blocks web fonts on `file://`, so system fonts show locally. On GitHub Pages the real fonts load.

## Editing content

Project data (text, figures, images, live links) lives in the `PROJECTS` array in `src/Deviro.jsx` (in `deviro-source.zip`). After editing, the site has to be rebuilt into `index.html` and `assets/`.

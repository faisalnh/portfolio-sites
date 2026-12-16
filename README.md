# Faisal Nur Hidayat · Portfolio

A static terminal-style portfolio that Google Sites can display as a full-page URL embed. The content lives in `portfolio.json`.

## Preview and edit

With Node.js 22+ and Python 3:

```sh
node --test
node build.mjs
python3 -m http.server --bind 127.0.0.1 --directory dist 8765
```

Open the [Terminal UI preview](http://127.0.0.1:8765/). Re-run the build after editing `portfolio.json`. Only projects explicitly marked `"access": "Public"` receive an HTTPS link.

## Host and embed

1. Push this project to a GitHub repository and set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Run **Build and deploy portfolio** from Actions if enabling Pages after the first push. Subsequent pushes to `main` rebuild, test, and deploy.
2. Confirm the Pages URL opens without a sign-in as an intended visitor. In a copy of the Google Site, use **Pages → + → Full page embed**, paste the Pages URL, and confirm the desktop and phone previews.
3. If it looks right in the copy, add it in the intended site and use **Pages → ⋮ → Make home page** if it should be the landing page. Publish from Google Sites once. Later updates are deployed to the same hosted URL.

The June portfolio's school activities gallery could not be verified for this build and is not copied. The footer points to the original June portfolio; if publishing the embed at that same URL, change `archiveUrl` to an archived copy first to avoid a circular link.

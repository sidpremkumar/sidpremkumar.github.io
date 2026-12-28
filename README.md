# My personal website!

### Check out the live version here: [sidpremkumar.com](https://sidpremkumar.com)

All content lives in `content.js`. After editing it, run:

```bash
npm install   # first time only
node build.js
```

This pre-renders every window into `index.html` (so search engines see the full content as plain HTML), and regenerates the schema.org JSON-LD, `sitemap.xml` and `robots.txt`. The `prerender` GitHub Action also runs it on every push.

### Mac and iPhone views

The site has two layouts over the same content: a Mac desktop and an iPhone home screen. Screens narrower than 700px start in the iPhone view and everything else starts in the Mac view. Visitors can switch from the Apple menu or the phone icon in the menu bar, and from the "Switch to Mac view" button on the iPhone home screen. The choice is remembered in `localStorage` under `sid-os-mode`. On wider screens the iPhone view is drawn inside a phone frame.

### Blog

Posts are Markdown files in `_blog/` (see `_blog/README.md` for the format). `node build.js` turns them into static pages under `/blog/`, plus the RSS feed and sitemap entries.

# My personal website!

### Check out the live version here: [sidpremkumar.com](https://sidpremkumar.com)

All content lives in `content.js`. After editing it, run:

```bash
npm install   # first time only
node build.js
```

This writes the pixel homepage (`index.html`, from `home/page.js`), renders the old Mac desktop into `os/index.html`, and regenerates the schema.org JSON-LD, `sitemap.xml` and `robots.txt`. The `prerender` GitHub Action also runs it on every push.

### Pixel homepage

Everything is in `home/`: `page.js` writes the HTML, `scene.js` is the Brooklyn waterfront (real NYC time and weather), `globe.js` the trip, `home.js` the rest. `activity.json` has a year of GitHub contributions and the language split; `node activity.js` refreshes it, and the Action does that every day. Add `?t=night&w=snow` to the URL to preview a time of day (`dawn`, `day`, `dusk`, `night`) and weather (`clear`, `cloud`, `rain`, `snow`).

### Mac and iPhone views

The old site lives at [/os](https://sidpremkumar.com/os/). It has two layouts over the same content: a Mac desktop and an iPhone home screen. Screens narrower than 700px start in the iPhone view and everything else starts in the Mac view. Visitors can switch from the Apple menu or the phone icon in the menu bar, and from the "Switch to Mac view" button on the iPhone home screen. The choice is remembered in `localStorage` under `sid-os-mode`. On wider screens the iPhone view is drawn inside a phone frame.

### Blog

Posts are Markdown files in `_blog/` (see `_blog/README.md` for the format). `node build.js` turns them into static pages under `/blog/`, plus the RSS feed and sitemap entries.

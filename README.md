# My personal website!

### Check out the live version here: [sidpremkumar.com](https://sidpremkumar.com)

All content lives in `content.js`. After editing it, run:

```bash
node build.js
```

This pre-renders every window into `index.html` (so search engines see the full content as plain HTML), and regenerates the schema.org JSON-LD, `sitemap.xml` and `robots.txt`. The `prerender` GitHub Action also runs it on every push.

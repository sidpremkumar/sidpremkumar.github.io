# Blog posts

One Markdown file per post. `my-post.md` becomes `https://sidpremkumar.com/blog/my-post/`.

```
---
title: "The headline"
date: "2026-12-28"
description: "One or two sentences. Shown on the blog home page and in search results."
---

Write the post here. Start sections with ##.
```

Optional fields: `updated: "2027-01-05"`, `image: "/blog/images/my-post/cover.png"` (share card and
top of the post), `draft: true` (not published; this repo is public, so the file is still visible on GitHub),
`unlisted: true` (published at its URL and marked Draft, but left out of the blog home page, main site, RSS and
sitemap, and search engines are told not to index it. Remove the line to list it).

A post can have its own `demo.css` and `demo.js` in `blog/my-post/`. The page loads them if they exist.

Images go in `blog/images/my-post/` and are used as `![what it shows](/blog/images/my-post/pic.png)`.

Then run `npm install` once and `node build.js`.

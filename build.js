#!/usr/bin/env node
/* ============================================================
   Static pre-render for SEO.

   Writes index.html (the pixel homepage, from home/page.js),
   the blog, sitemap.xml and robots.txt. It also renders the
   windows of the old Mac desktop into os/index.html between
   <!-- prerender:KEY --> markers.

   Run after editing content.js:   node build.js
   (A GitHub Action also runs it on every push.)
   ============================================================ */

"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = __dirname;
const SITE = "https://sidpremkumar.com";

// Load content.js in a sandbox that looks like a browser window.
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(ROOT, "content.js"), "utf8"), sandbox);
const C = sandbox.window.SITE_CONTENT;
const R = require("./render.js");

// Build the blog, then load its posts into C.writing the same way os/index.html does.
const blog = require("./blog.js").build(ROOT, SITE, C);
vm.runInContext(blog.script, sandbox);

// Last time the site's content changed, as a full ISO 8601 datetime with
// timezone (Google rejects date-only values for ProfilePage.dateModified).
// Taken from git so rebuilding unchanged content doesn't churn the output.
function lastModified() {
  try {
    const out = require("child_process")
      .execSync("git log -1 --format=%cI -- content.js render.js home/page.js", { cwd: ROOT })
      .toString()
      .trim();
    if (out) return new Date(out).toISOString();
  } catch (e) {
    /* not a git checkout — fall through */
  }
  return new Date().toISOString();
}
const modified = lastModified();

/* ---------------- schema.org structured data ---------------- */
function isoDuration(sec) {
  return "PT" + Math.floor(sec / 60) + "M" + (sec % 60) + "S";
}

const personId = SITE + "/#person";
const current = C.work[0];

const graph = [
  {
    "@type": "WebSite",
    "@id": SITE + "/#website",
    url: SITE + "/",
    name: "Sid Premkumar",
    inLanguage: "en-US",
    publisher: { "@id": personId },
  },
  {
    "@type": "ProfilePage",
    "@id": SITE + "/#profile",
    url: SITE + "/",
    name: "Sid Premkumar · Head of Platform at Vitalize",
    isPartOf: { "@id": SITE + "/#website" },
    mainEntity: { "@id": personId },
    dateModified: modified,
  },
  {
    "@type": "Person",
    "@id": personId,
    name: C.about.name,
    alternateName: [C.about.fullName, "sidpremkumar"],
    givenName: "Sidhartha",
    familyName: "Premkumar",
    url: SITE + "/",
    image: SITE + C.about.photo,
    jobTitle: C.about.jobTitle,
    worksFor: { "@type": "Organization", name: current.company, url: current.url },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Brooklyn",
      addressRegion: "NY",
      addressCountry: "US",
    },
    description: C.about.summary,
    disambiguatingDescription: C.about.disambiguation,
    alumniOf: C.about.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school, url: e.url })),
    hasCredential: C.about.education.map((e) => ({
      "@type": "EducationalOccupationalCredential",
      name: e.degree,
      credentialCategory: "degree",
      recognizedBy: { "@type": "CollegeOrUniversity", name: e.school, url: e.url },
    })),
    homeLocation: { "@type": "Place", name: "Brooklyn, New York" },
    sameAs: C.about.sameAs.concat(C.apps.map((a) => a.appStoreUrl)),
    knowsAbout: C.skills.flatMap((g) => g.items.map((i) => i.split(" — ")[0])),
    hasOccupation: C.work.map((w) => ({
      "@type": "Role",
      roleName: w.title,
      startDate: w.start,
      ...(w.end ? { endDate: w.end } : {}),
      description: w.details.join(" "),
      memberOf: { "@type": "Organization", name: w.company },
    })),
  },
  ...C.apps.map((a) => ({
    "@type": "MobileApplication",
    name: a.name,
    description: a.description,
    operatingSystem: "iOS",
    applicationCategory: a.appCategory,
    url: a.appStoreUrl,
    image: SITE + a.icon,
    screenshot: (a.screenshots || []).map((s) => SITE + s.src),
    datePublished: a.released,
    author: { "@id": personId },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  })),
  {
    "@type": "ItemList",
    name: "Videos by Sid Premkumar",
    itemListElement: C.videos.map((v, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "VideoObject",
        name: v.title,
        description: `${v.title}: a short film shot and edited by Sid Premkumar.`,
        thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
        uploadDate: v.date,
        duration: isoDuration(v.seconds),
        contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
        embedUrl: `https://www.youtube.com/embed/${v.id}`,
        creator: { "@id": personId },
      },
    })),
  },
  {
    "@type": "ItemList",
    name: "Writing by Sid Premkumar",
    itemListElement: R.writingByDate(C).map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "BlogPosting",
        headline: p.title,
        url: p.url,
        datePublished: new Date(p.date + " UTC").toISOString().slice(0, 10),
        description: p.description,
        author: { "@id": personId },
        publisher: { "@type": "Organization", name: p.site },
      },
    })),
  },
  {
    "@type": "ItemList",
    name: "Open source projects by Sid Premkumar",
    itemListElement: C.projects.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "SoftwareSourceCode",
        name: p.name,
        description: p.description,
        codeRepository: p.url,
        programmingLanguage: p.lang,
        author: { "@id": personId },
      },
    })),
  },
];

const toJsonld = (nodes) =>
  '<script type="application/ld+json">\n' +
  JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }, null, 2)
    .replace(/</g, "\\u003c") +
  "\n</script>";
const jsonld = toJsonld(graph);

/* ---------------- homepage and the Mac desktop ---------------- */
// <link rel="me"> for each profile: another signal that they are all one person.
const relme = C.about.sameAs.map((u) => `\n  <link rel="me" href="${u}">`).join("");

const activity = JSON.parse(fs.readFileSync(path.join(ROOT, "home/activity.json"), "utf8"));
fs.writeFileSync(path.join(ROOT, "index.html"), require("./home/page.js")({ C, R, activity, jsonld, relme, site: SITE }));

// The About page carries the same Person, so search engines tie both pages to one entity.
const aboutGraph = [
  {
    "@type": "AboutPage",
    "@id": SITE + "/about/#page",
    url: SITE + "/about/",
    name: "About Sid Premkumar",
    isPartOf: { "@id": SITE + "/#website" },
    mainEntity: { "@id": personId },
  },
  ...graph.filter((n) => n["@type"] === "WebSite" || n["@type"] === "Person"),
];
fs.mkdirSync(path.join(ROOT, "about"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "about/index.html"), require("./home/about.js")({ C, jsonld: toJsonld(aboutGraph), relme, site: SITE }));

const blocks = {
  about: R.about(C),
  resume: R.resume(C),
  skills: R.skills(C),
  writing: R.writing(C),
  projects: R.projects(C),
  apps: R.apps(C),
  videos: R.videos(C),
};

const indexPath = path.join(ROOT, "os/index.html");
let html = fs.readFileSync(indexPath, "utf8");
for (const [key, body] of Object.entries(blocks)) {
  const re = new RegExp(`(<!-- prerender:${key} -->)[\\s\\S]*?(<!-- /prerender:${key} -->)`);
  if (!re.test(html)) throw new Error(`missing prerender marker: ${key}`);
  html = html.replace(re, (_, open, close) => `${open}${body}${close}`);
}
fs.writeFileSync(indexPath, html);

/* ---------------- sitemap + robots ---------------- */
const pages = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  { loc: "/about/", priority: "0.9", changefreq: "monthly" },
  { loc: "/blog/", priority: "0.9", changefreq: "weekly", lastmod: blog.posts.map((p) => p.updated || p.date).sort().pop() },
  ...blog.posts.map((p) => ({ loc: p.path, priority: "0.8", changefreq: "monthly", lastmod: p.updated || p.date })),
  { loc: "/batalla-naval/", priority: "0.8", changefreq: "monthly" },
  { loc: "/batalla-naval/support/", priority: "0.4", changefreq: "yearly" },
  { loc: "/batalla-naval/privacy/", priority: "0.3", changefreq: "yearly" },
  { loc: "/force-push/support/", priority: "0.4", changefreq: "yearly" },
  { loc: "/force-push/privacy/", priority: "0.3", changefreq: "yearly" },
];
const imageTags = (loc) =>
  loc === "/"
    ? [C.about.photo, ...C.apps.map((a) => a.icon)]
        .map((src) => `\n    <image:image><image:loc>${SITE}${src}</image:loc></image:image>`)
        .join("")
    : "";
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
  pages
    .map(
      (p) =>
        `  <url>\n    <loc>${SITE}${p.loc}</loc>\n    <lastmod>${p.lastmod || modified}</lastmod>\n` +
        `    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>${imageTags(p.loc)}\n  </url>`
    )
    .join("\n") +
  "\n</urlset>\n";
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);

fs.writeFileSync(
  path.join(ROOT, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
);

console.log(
  `prerendered ${Object.keys(blocks).length} blocks · ${C.work.length} jobs · ` +
    `${C.apps.length} apps · ${C.videos.length} videos · ${blog.posts.length} blog posts · sitemap ${pages.length} urls`
);

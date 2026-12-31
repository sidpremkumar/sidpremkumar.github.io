/* Writes the homepage. build.js calls it with the content, so index.html is generated: edit this file instead. */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = (n) => n.toLocaleString("en-US");
const file = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");
const asset = (f) => `/home/${f}?v=${crypto.createHash("sha1").update(file(f)).digest("hex").slice(0, 8)}`;
const SPRITES = JSON.parse(file("sprites.js").match(/window\.SP = (.*);/)[1]);
const ico = (id) => {
  const [set, name] = id.split("/");
  const rows = SPRITES[set].art[name]; // sized here so the page doesn't move when the script draws it
  return `<canvas class="ico" aria-hidden="true" data-art="${id}" data-k="2" width="${rows[0].length}" height="${rows.length}" style="width:${rows[0].length * 2}px;height:${rows.length * 2}px"></canvas>`;
};

const LOGOS = JSON.parse(file("logos.json")); // from simple-icons (CC0)
const POST_ICONS = { "palworld": "own/phone", "moving-fast": "pix/heart", "next-calculators": "ui/calc", "terraform-cloud": "ui/command", gzip: "ui/file", "nat-gateway": "ui/home", "custom-eval": "ui/display", observe: "chat/search", animations: "ui/playKey", hallucinations: "ui/moon", "api-providers": "ui/contrast", cheapest: "chat/money", llama: "ui/desktop" };
const REPO_ICONS = { nojit: "own/phone", bcommit: "ui/pr", BetterTabbing: "ui/winDisplay", BetterDraw: "chat/tool", BetterPasting: "pix/clipboard", terraprem: "ui/command", "mta-dashboard": "pix/clock", Optimodel: "ui/lock", pd2slack: "chat/reminder", HNews: "ui/app", Sync2Jira: "ui/task", Fancy: "ui/music", "Woof-Are-You": "pix/heart" };
const STOPS = [["Delhi", "Where I'm from"], ["Mumbai", "Moved down the coast"], ["Boston", "Then to the US"], ["New York", "Down to the city"], ["San Francisco", "Out west for a bit"], ["New York", "And back home"]];

module.exports = function page({ C, R, activity, jsonld, relme, site }) {
  const posts = R.writingByDate(C);
  const own = posts.filter((p) => p.url.startsWith(site + "/"));
  const others = posts.filter((p) => !p.url.startsWith(site + "/"));
  const top = own.slice(0, 5).concat(others.slice(0, Math.max(1, 5 - own.length)));
  const rest = posts.filter((p) => !top.includes(p));
  const repos = [...C.projects].sort((a, b) => (+b.stars || 0) - (+a.stars || 0));
  const days = activity.days;
  const dayName = (i) => new Date(Date.parse(activity.start) + i * 864e5).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  const best = days.indexOf(Math.max(...days));
  let streak = 0;
  for (let i = days.length - 1; i >= 0 && (days[i] || i === days.length - 1); i--) if (days[i]) streak++;

  const count = (n) => `<b data-n="${n}">${num(n)}</b>`;
  const stat = (icon, big, small) => `<div class="stat">${ico(icon)}<div>${big}<span>${small}</span></div></div>`;
  const head = (title, side = "") => `<div class="head"><h2>${title}</h2>${side}</div>`;
  const row = (icon, title, sub, url, mine, about) =>
    `<a class="row it" href="${esc(url)}"><span class="slot">${ico(icon)}</span><div><b>${esc(title)}</b>${about ? `<span>${esc(about)}</span>` : ""}<span>${esc(sub)}</span></div><i class="out" aria-hidden="true">${mine ? "→" : "↗"}</i></a>`;
  const post = (p) => {
    const mine = own.includes(p);
    const key = Object.keys(POST_ICONS).find((k) => p.url.includes(k));
    return row(POST_ICONS[key] || "ui/file", p.title, (mine ? "" : p.site + ", ") + p.date, mine ? p.url.slice(site.length) : p.url, mine, p.description);
  };
  const repo = (p) => row(REPO_ICONS[p.name] || "ui/folder", p.name + (p.stars ? "  ★ " + p.stars : ""), p.description, p.url);
  const more = (label, less, inner) =>
    `<details class="more"><summary><i class="pm" aria-hidden="true"></i><span class="lbl">${label}</span><span class="less">${less}</span></summary><div class="in"><div class="pad">${inner}</div></div></details>`;
  const fold = (id, fx, icon, title, hint, inner) =>
    `<details class="fold" id="${id}" data-fx="${fx}"><summary>${ico(icon)}<h2>${title}</h2><span class="hint">${esc(hint)}</span><i class="pm" aria-hidden="true"></i></summary><div class="in"><div class="pad">${inner}</div></div></details>`;
  const years = (p) => p.replace(/[a-z]+ (\d{4})/gi, "$1").replace(/^(\d{4}) . \1$/, "$1");
  const langs = activity.languages.filter((l) => l.name !== "Other");
  const tool = (item) => {
    const [name, note = ""] = item.split(" — ");
    const l = LOGOS[name];
    const light = l && ["#FCC624", "#61DAFB", "#24C8D8"].includes(l.color);
    const logo = l ? `<svg viewBox="0 0 24 24" fill="${light ? "#2b1a12" : "#fff"}"><path d="${l.path}"/></svg>` : esc(name.slice(0, 2));
    return `<li class="it"><i class="logo" style="background:${l ? l.color : "#2b1a12"}" aria-hidden="true">${logo}</i><div><b>${esc(name)}</b><span>${esc(note)}</span></div></li>`;
  };
  const films = (list) =>
    `<div class="films">${list.map((v) => `<a class="film" href="https://www.youtube.com/watch?v=${v.id}"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="${esc(v.title)} video thumbnail" width="320" height="180" loading="lazy"><b>${esc(v.title)}</b></a>`).join("")}</div>`;
  const app = (id, a) =>
    `<a class="app" href="${esc(a.appStoreUrl)}"><div class="stage" style="--h:58" id="a-${id}"></div><div class="cap"><img src="${a.icon}" alt="${esc(a.name)} app icon" width="52" height="52" loading="lazy"><div><h3>${esc(a.name)}</h3><p>${esc(a.subtitle)}</p></div></div></a>`;

  const title = "Sid Premkumar · Head of Platform at Vitalize · Software Engineer in New York";
  const desc = "Sid Premkumar (Sidhartha Premkumar) is Head of Platform at Vitalize and founder of Skippy, an AI site reliability agent acquired by Vitalize. Infrastructure, Kubernetes, Go and TypeScript engineer in New York. Resume, open source projects, iOS apps, writing and videos.";
  const card = "Founder of Skippy (acquired by Vitalize), now leading Platform at Vitalize. Infrastructure engineer in New York: resume, projects, apps, writing and videos.";

  return `<!doctype html>
<html lang="en">
<!-- generated by build.js from home/page.js and content.js, do not edit -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="Sid Premkumar">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="${site}/">
<link rel="alternate" type="application/rss+xml" title="Sid Premkumar's Blog" href="${site}/blog/feed.xml">${relme}
<link rel="icon" type="image/png" href="/images/icon.png">
<link rel="apple-touch-icon" href="/images/linkedin-dp.jpeg">
<meta name="theme-color" content="#f6f3ea">
<meta name="apple-mobile-web-app-title" content="Sid Premkumar">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Sid Premkumar">
<meta property="og:url" content="${site}/">
<meta property="og:title" content="Sid Premkumar · Head of Platform at Vitalize">
<meta property="og:description" content="${esc(card)}">
<meta property="og:image" content="${site}/images/share-card.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Pixel art of Sid and his dog on the Brooklyn waterfront at dusk, with the Brooklyn Bridge and Manhattan behind them">
<meta property="og:locale" content="en_US">
<meta property="profile:first_name" content="Sid">
<meta property="profile:last_name" content="Premkumar">
<meta property="profile:username" content="sidpremkumar">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Sid Premkumar · Head of Platform at Vitalize">
<meta name="twitter:description" content="${esc(card.split(":")[0])}.">
<meta name="twitter:image" content="${site}/images/share-card.png">
<script>${file("head.js")}</script>
<link rel="stylesheet" href="${asset("style.css")}">
${jsonld}
</head>
<body><div class="wrap">
<header class="top"><b>Sid Premkumar</b><nav aria-label="Site"><a href="#apps">Apps</a><a href="#from">From</a><a href="#commits">Commits</a><a href="#work">Work</a><a href="/blog/">Writing</a><a href="#projects">Projects</a><a href="#films">Films</a><a href="/about/">About</a></nav></header>
<div class="scene" id="scene"><canvas id="c" role="img" aria-label="Pixel art of Sid and the dog on the Brooklyn waterfront. The Manhattan skyline is a year of GitHub contributions."></canvas></div>
<div class="say"><span id="say">Tap a building, or anywhere to walk. The skyline is my last year of commits.</span><span id="wx"></span></div>
<main>
<div class="hero"><div><h1>I’m Sid Premkumar. I build infrastructure, and a lot of small apps.</h1><div class="me"><img src="${C.about.photo}" alt="Portrait of Sid Premkumar" width="84" height="84"><p>Software engineer in New York, and Head of Platform at <a href="https://vitalize.care">Vitalize</a>. Before that I founded Skippy, an AI site reliability agent Vitalize acquired. I live in Brooklyn. <a href="/about/">More about me</a></p></div></div>
<div class="stats">${stat("pix/flame", count(activity.total), "GitHub contributions this year")}${stat("ui/event", `<b>${streak} days</b>`, "current streak")}${stat("ui/command", `<b>${langs.length} languages</b>`, `mostly ${langs[0].name} and ${langs[1].name}`)}${stat("ui/playKey", `<b>${C.videos.length}</b>`, "short films")}</div></div>
<section id="apps">${head("Apps", "<span>Made for me first, then everyone else</span>")}<div class="apps">${app("old", C.apps[0])}${app("naval", C.apps[1])}</div>${more("More about the apps", "Hide the details", `<div class="about">${C.apps.map((a) => `<div class="it"><h3>${esc(a.name)}</h3><p class="kind">${esc(`${a.category} · ${a.platform} · ${a.price}`)}</p><p>${esc(a.description)}${a.tech ? ` Built with ${esc(a.tech.join(", "))}.` : ""}</p><p><a href="${esc(a.appStoreUrl)}">App Store</a>${a.siteUrl ? ` · <a href="${a.siteUrl}">${esc(a.name)} website</a>` : ""}</p><div class="shots">${a.screenshots.map((x) => `<img src="${x.src}" alt="${esc(x.alt)}" width="140" height="304" loading="lazy">`).join("")}</div></div>`).join("")}</div>`)}</section>
<section id="from">${head("Delhi to Brooklyn, the long way", "<span>Day and night on the globe are live</span>")}<div class="trip"><div class="stage" style="--h:118" id="globe" role="img" aria-label="Pixel globe with a plane flying from Delhi to Mumbai, Boston, New York, San Francisco and back to New York"></div><ol id="stops">${STOPS.map(([n, s]) => `<li><button type="button"><i class="slot"><canvas class="ico" aria-hidden="true"></canvas></i><span><b>${n}</b>${s}</span></button></li>`).join("")}</ol></div></section>
<section id="commits">${head("A year of commits", '<span id="wk" aria-live="polite"></span>')}<div class="stage" style="--h:118" id="city" tabindex="0" role="img" aria-label="${num(activity.total)} GitHub contributions in the last year, drawn as a city with one building per week, and a train with one car per language. Arrow keys move between weeks."></div>
<ul id="langs" aria-label="Languages by share of commits">${activity.languages.map((l) => `<li><button type="button" aria-pressed="false"><i style="background:${l.color}"></i>${esc(l.name)} <span>${l.pct}%</span></button></li>`).join("")}</ul>
<div class="facts">${stat("pix/trophy", count(activity.lifetime), "all time")}${stat("ui/pr", `<b>${Math.round((activity.total / activity.lifetime) * 100)}%</b>`, "of those in the last year")}${stat("pix/clock", `<b>Every ${Math.round((days.length * 1440) / activity.total)} min</b>`, "on average, sleep included")}${stat("pix/heart", count(days[best]), "on the best day, " + dayName(best))}</div></section>
<section id="work">${head("Work")}<div class="stage" style="--h:24" id="train" aria-hidden="true"></div><div class="line">${C.work.map((w) => `<div class="stop"><img src="${w.image}" alt="${esc(w.company)} logo" width="44" height="44" loading="lazy"><b>${esc(w.company)}</b><span>${esc(w.title)}</span><span>${esc(years(w.period))}</span>${w.extra ? `<span>${esc(w.extra)}</span>` : ""}</div>`).join("")}</div>
${more("What I did at each stop", "Hide the details", `<div class="jobs">${C.work.map((w) => `<div class="it"><h3>${esc(w.title)}, ${esc(w.company)}</h3><p class="kind">${esc(w.period)}${w.extra ? " · " + esc(w.extra) : ""}</p><ul>${w.details.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>`).join("")}${C.about.education.map((e) => `<div class="it"><h3>${esc(e.degree)}, ${esc(e.school)}</h3></div>`).join("")}</div>`)}</section>
<div class="two"><section id="writing">${head("Writing")}${top.map(post).join("")}${more(`${rest.length} more posts`, "Show fewer", rest.map(post).join(""))}<p class="also"><a class="all" href="/blog/">Everything on the blog →</a><span>Also on ${C.writing.filter((w) => !w.allPostsUrl.startsWith(site)).map((w) => `<a href="${esc(w.allPostsUrl)}">${esc(w.site)}</a>`).join(", ")}</span></p></section>
<section id="projects">${head("Projects")}${repos.slice(0, 6).map(repo).join("")}${more(`${repos.length - 6} more projects`, "Show fewer", repos.slice(6).map(repo).join(""))}</section></div>
<div class="folds">${fold("films", "curtain", "ui/playKey", "Films", "Travel edits and drone footage. Latest: " + C.videos[0].title, `${films(C.videos.slice(0, 6))}${more(`${C.videos.length - 6} more films`, "Show fewer", films(C.videos.slice(6)))}<a class="all" href="https://www.youtube.com/@sidpremkumar4272/videos">Subscribe on YouTube ↗</a>`)}
${fold("tools", "", "ui/settings", "Toolbox", "Kubernetes, Terraform, Go, TypeScript, Swift and friends", `<div class="tools">${C.skills.map((s) => `<div><h3>${esc(s.category)}</h3><ul>${s.items.map(tool).join("")}</ul></div>`).join("")}</div>`)}</div>
</main>
<div class="stage" style="--h:46" id="end" role="img" aria-label="Pixel art of Sid asleep under the stars"></div>
<footer><a href="/about/">About</a> · <a href="/blog/">Blog</a> · <a href="https://github.com/sidpremkumar">GitHub</a> · <a href="https://www.linkedin.com/in/sid-premkumar/">LinkedIn</a> · <a href="https://www.youtube.com/@sidpremkumar4272">YouTube</a> · <a href="mailto:sid.premkumar@gmail.com">Email</a> · <a href="/os/">The old Mac desktop</a> · Weather by <a href="https://open-meteo.com/">Open-Meteo</a></footer>
</div>
<script>const ACT=${JSON.stringify(activity).replace(/</g, "\\u003c")};</script>
${["sprites.js", "earth.js", "px.js", "home.js", "globe.js", "scene.js"].map((f) => `<script src="${asset(f)}"></script>`).join("\n")}
<script>openUp(document.getElementById(location.hash.slice(1)))</script>
</body>
</html>
`;
};

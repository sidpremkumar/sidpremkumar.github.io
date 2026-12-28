#!/usr/bin/env node
/* Refreshes home/activity.json: contributions per day from the public GitHub
   profile page, and the all-time total and language split from the city graphic
   in github.com/sidpremkumar/sidpremkumar. Run daily by the prerender Action.
   (The GraphQL API undercounts: it only sees what its token can read.) */
"use strict";
const fs = require("fs");
const path = require("path");
const USER = "sidpremkumar";
const get = async (url) => {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (pixel-home)" } });
  if (!r.ok) throw new Error(`${r.status} from ${url}`);
  return r.text();
};
(async () => {
  const page = await get(`https://github.com/users/${USER}/contributions`);
  const counts = {};
  for (const [, id, text] of page.matchAll(/for="(contribution-day-component-\d+-\d+)"[^>]*>([^<]*)<\/tool-tip>/g))
    counts[id] = parseInt(text.trim().replace(/,/g, ""), 10) || 0;
  const days = [];
  for (const [tag] of page.matchAll(/<td[^>]*class="ContributionCalendar-day"[^>]*>/g)) {
    const id = /id="(contribution-day-component-\d+-\d+)"/.exec(tag);
    const date = /data-date="([\d-]+)"/.exec(tag);
    if (id && date) days.push([date[1], counts[id[1]] || 0]);
  }
  days.sort((a, b) => a[0].localeCompare(b[0]));
  const total = days.reduce((n, d) => n + d[1], 0);
  if (days.length < 350 || !total) throw new Error(`unexpected contributions page: ${days.length} days, ${total} total`);

  const svg = await get(`https://raw.githubusercontent.com/${USER}/${USER}/main/skyline.svg`);
  const lifetime = /font-weight="bold">([\d,]+)<\/tspan>/.exec(svg);
  const languages = [...svg.matchAll(/<rect [^>]*width="10" height="10"[^>]*fill="(#\w{6})"\/><text[^>]*>([^<]+?) <tspan[^>]*>([\d.]+)%/g)]
    .map(([, color, name, pct]) => ({ name, pct: +pct, color }));
  if (!lifetime || languages.length < 3) throw new Error("couldn't read the city graphic");
  const out = { total, lifetime: +lifetime[1].replace(/,/g, ""), languages, start: days[0][0], days: days.map((d) => d[1]) };
  fs.writeFileSync(path.join(__dirname, "home/activity.json"), JSON.stringify(out) + "\n");
  console.log(`${total} this year · ${out.lifetime} all time · ${languages.length} languages · ${days.length} days`);
})().catch((e) => { console.error(e.message); process.exit(1); });

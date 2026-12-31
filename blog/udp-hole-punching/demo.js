/* Interactive figures for the UDP hole punching post.
   Each <figure class="demo" data-demo="name"> in the post is filled in by demos[name]. */
(() => {
  "use strict";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const both = (fn) => ["mac", "phone"].forEach(fn);

  /* ---------- pixel icons: one character per pixel ---------- */
  const INK = { k: "var(--px)", w: "#fff8e6", b: "#5aa9e6", g: "#9a948a", o: "#ffb35c", r: "#cf3b2e", n: "#56b870" };
  const ART = {
    mac: ["............", ".kkkkkkkkkk.", ".kbbbbbbbbk.", ".kbbwbbbbbk.", ".kbbbbbbbbk.", ".kbbbbbbbbk.", ".kkkkkkkkkk.", "kggggggggggk", "kkkkkkkkkkkk", "............"],
    phone: ["...kkkkkk...", "...kooook...", "...kooook...", "...kowook...", "...kooook...", "...kooook...", "...kooook...", "...kwwwwk...", "...kwkkwk...", "...kkkkkk..."],
    router: ["..k......k..", "..k......k..", "..k......k..", "..k......k..", "kkkkkkkkkkkk", "kwwwwwwwwwwk", "kwnwnwrwwwwk", "kwwwwwwwwwwk", "kkkkkkkkkkkk", ".kk......kk."],
    server: [".kkkkkkkkkk.", ".kggggggnnk.", ".kkkkkkkkkk.", ".kggggggnnk.", ".kkkkkkkkkk.", ".kggggggnnk.", ".kkkkkkkkkk.", ".....kk.....", "..kkkkkkkk..", "............"],
    tv: ["...k....k...", "....k..k....", "kkkkkkkkkkkk", "kbbbbbbbbbbk", "kbbwbbbbbbbk", "kbbbbbbbbbbk", "kbbbbbbbbbbk", "kkkkkkkkkkkk", "..kk....kk..", "............"],
    stranger: ["....kkkk....", "...kwwwwk...", "...kkwkkk...", "...kwwwwk...", "....kkkk....", "..krrrrrrk..", ".krrrrrrrrk.", ".krrrrrrrrk.", ".krrrrrrrrk.", ".kkkkkkkkkk."],
  };
  const icon = (name) =>
    `<svg viewBox="0 0 12 10" shape-rendering="crispEdges" aria-hidden="true">${ART[name]
      .flatMap((row, y) => [...row].map((c, x) => (INK[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" style="fill:${INK[c]}"/>` : "")))
      .join("")}</svg>`;
  // door: which side of a router faces the internet ("l" or "r").
  const node = (id, art, name, { small = "", door = "" } = {}) =>
    `<div class="node ${id}" data-node="${id}"><span class="pic">${icon(art)}${door ? `<i class="door ${door}"></i>` : ""}</span><span class="name">${name}</span><small>${small}</small></div>`;

  /* ---------- helpers shared by the figures ---------- */
  function kit(fig, edges = []) {
    const $ = (s) => fig.querySelector(s);
    const stage = $(".stage");

    /* One thing at a time. Clicking while something moves finishes it at once, then does the new thing. */
    const queue = [];
    let busy = false, skip = false;
    async function start(fn) {
      queue.push(fn);
      if (busy) return void (skip = true);
      busy = true;
      fig.classList.add("busy");
      while (queue.length) {
        const next = queue.shift();
        skip = queue.length > 0;
        await next();
      }
      busy = skip = false;
      fig.classList.remove("busy");
    }
    const on = (name, fn) => $(`[data-do="${name}"]`).addEventListener("click", () => start(fn));

    // Calls fn with 0 to 1 on every frame. Pauses when the tab is hidden.
    const tween = (ms, fn = () => {}) =>
      new Promise((done) => {
        let t = 0, last;
        const frame = (now) => {
          t = skip ? ms : t + Math.min(now - (last ?? now), 50);
          last = now;
          fn(Math.min(t / ms, 1));
          t < ms ? requestAnimationFrame(frame) : done();
        };
        requestAnimationFrame(frame);
      });

    const say = (text, tone = "") => {
      $(".say").className = `say ${tone}`;
      const el = $(".say .live");
      if (el.innerHTML === text) return;
      el.innerHTML = text;
      if (!still) el.animate([{ opacity: 0.2 }, { opacity: 1 }], 220);
    };
    // The filled button is the one worth pressing next.
    const suggest = (...names) => fig.querySelectorAll("[data-do]").forEach((b) => b.classList.toggle("next", names.includes(b.dataset.do)));
    const note = (id, text, tone = "") => {
      const el = $(`[data-node="${id}"] small`);
      el.innerHTML = text;
      el.className = tone;
    };
    const door = (id, open) => $(`[data-node="${id}"] .door`).classList.toggle("open", !!open);

    /* Wires between the nodes, redrawn whenever the figure changes size. */
    const at = (id) => {
      const s = stage.getBoundingClientRect();
      const [kind, name] = id.startsWith("door:") ? [".door", id.slice(5)] : ["svg", id];
      const n = $(`[data-node="${name}"] ${kind}`).getBoundingClientRect();
      return [n.left - s.left + n.width / 2, n.top - s.top + n.height / 2];
    };
    if (stage) {
      stage.insertAdjacentHTML("afterbegin", `<svg class="wires" aria-hidden="true">${edges.map((e) => `<line data-edge="${e}"/>`).join("")}</svg>`);
      new ResizeObserver(() => {
        for (const line of stage.querySelectorAll("line")) {
          const [[x1, y1], [x2, y2]] = line.dataset.edge.split(" ").map(at);
          for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) line.setAttribute(k, v);
        }
        clear();
      }).observe(stage);
    }
    const wire = (edge, live) => $(`[data-edge="${edge}"]`).classList.toggle("live", !!live);
    const clear = () => stage.querySelectorAll(".mark").forEach((m) => m.remove());

    /* Moves a packet along nodes in one smooth motion. pass: what to do as it goes through a node.
       drop: a closed door stops it, and the mark stays until the next packet. */
    async function send(ids, label, { who = "", drop = false, pass = {}, lane = 0, delay = 0 } = {}) {
      clear();
      if (delay) await tween(delay);
      const dot = document.createElement("i"), tag = document.createElement("span");
      dot.className = `dot ${who}`;
      tag.className = `tag ${who}`;
      tag.textContent = label;
      stage.append(dot, ...(label ? [tag] : []));
      const place = (x, y) => {
        dot.style.transform = `translate(${x}px, ${y + lane}px)`;
        const half = tag.offsetWidth / 2, w = stage.clientWidth;
        tag.style.transform = `translate(${Math.min(Math.max(x - half, 3), w - half * 2 - 3)}px, ${y - 50}px)`;
      };
      const path = drop ? [...ids.slice(0, -1), `door:${ids.at(-1)}`] : ids;
      let passed = 0;
      const reach = (j) => {
        while (passed < j) pass[ids[++passed]]?.((text) => (tag.textContent = text));
      };
      // d is how far along the path to be, from 0 to 1.
      const move = (d) => {
        const pts = path.map(at), far = [0];
        for (let j = 1; j < pts.length; j++) far.push(far[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
        const now = d * far.at(-1);
        let j = 1;
        while (j < pts.length - 1 && now >= far[j]) j++;
        reach(d >= 1 ? j : j - 1);
        const f = (now - far[j - 1]) / (far[j] - far[j - 1] || 1);
        place(pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f);
        return { from: pts.at(-2), to: pts.at(-1) };
      };
      if (still) {
        for (let j = 0; j < path.length; j++) {
          place(...at(path[j]));
          reach(j);
          await tween(450);
        }
      } else await tween((path.length - 1) * 680, (p) => move(0.5 * p + 0.25 * (1 - Math.cos(Math.PI * p))));

      if (drop) {
        const { from, to } = move(1);
        const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
        const back = (px) => place(to[0] + ((from[0] - to[0]) / len) * px, to[1] + ((from[1] - to[1]) / len) * px);
        dot.className = "dot no mark";
        tag.className = "tag no mark";
        tag.textContent = "refused";
        const d = $(`[data-node="${ids.at(-1)}"] .door`);
        if (!still) d.animate([{ transform: "none" }, { transform: "translateX(3px)" }, { transform: "translateX(-3px)" }, { transform: "none" }], 240);
        await tween(still ? 1 : 260, (p) => back(Math.min(20, len * 0.2) * (1 - (1 - p) ** 2)));
        return;
      }
      dot.remove();
      tag.remove();
      if (!still) $(`[data-node="${ids.at(-1)}"] svg`).animate([{ transform: "none" }, { transform: "scale(1.16)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    }
    return { $, say, send, on, start, tween, wire, door, note, suggest, clear, skipping: () => skip };
  }
  const head = (title, hint) => `<h4>${title}</h4><p class="hint">${hint}</p>`;
  // Hidden copies of the longest messages hold the space, so the buttons never move.
  const SAY = (...longest) => `<div class="say"><p class="live" role="status"></p>${longest.map((t) => `<p class="ghost" aria-hidden="true">${t}</p>`).join("")}</div>`;
  const EDGES = ["mac macr", "macr phoner", "phoner phone"];
  const PATH = (server = "") =>
    `<div class="stage path ${server ? "with-server" : ""}">${server}${node("mac", "mac", "Mac")}${node("macr", "router", "Mac's router", { door: "r" })}${node("phoner", "router", "iPhone's router", { door: "l" })}${node("phone", "phone", "iPhone")}</div>`;
  const NAME = { mac: "Mac", phone: "iPhone" };
  const OTHER = { mac: "phone", phone: "mac" };

  const demos = {
    /* ---------- 1. a router and its notebook ---------- */
    router(fig) {
      const NOLINE = "Refused. Nobody inside has sent anything yet, so there's no line in the notebook for this. Send something from the laptop first.";
      const wrote = (name, port) => `The router put its own address on the ${name}'s packet, picked port ${port}, and wrote that down. Now have the website reply.`;
      const strange = (port) => `Refused. Port ${port} is in the notebook, but that line only lets the website in. Most routers check who is knocking.`;
      fig.innerHTML = `${head("One router, one notebook", "Send a packet out, then try to get in from outside. The red bar is the router's door.")}
        <div class="stage home">${node("laptop", "mac", "Laptop")}${node("router", "router", "Router", { small: "203.0.113.5", door: "r" })}${node("site", "server", "Website")}${node("tv", "tv", "TV")}${node("stranger", "stranger", "Stranger")}</div>
        <table class="notebook"><caption>The router's notebook</caption><thead><tr><th>Port</th><th>Belongs to</th><th>Lets in</th></tr></thead><tbody><tr data-line="laptop"></tr><tr data-line="tv"></tr></tbody></table>
        ${SAY(NOLINE, wrote("laptop", 4001), strange(4001))}
        <div class="row"><button data-do="laptop">Laptop sends</button><button data-do="tv">TV sends</button><button data-do="reply">Website replies</button><button data-do="stranger">Stranger sends</button></div>`;
      const k = kit(fig, ["laptop router", "tv router", "router site", "router stranger"]);
      const PORT = { laptop: 4001, tv: 4002 }, WHO = { laptop: "laptop", tv: "TV" };
      const lines = {};
      let last = null;
      const draw = () => {
        for (const id in PORT) k.$(`[data-line="${id}"]`).innerHTML = lines[id] ? `<td>${PORT[id]}</td><td>${WHO[id]}</td><td>the website</td>` : "<td>–</td><td></td><td></td>";
      };
      const flash = (id, tone) => {
        fig.querySelectorAll("[data-line]").forEach((r) => (r.className = r.dataset.line === id ? tone : ""));
      };
      const out = (id) => async () => {
        flash();
        k.say(`The ${WHO[id]} sends a packet to the website.`);
        await k.send([id, "router", "site"], `from ${WHO[id]}`, {
          pass: {
            router: (relabel) => {
              relabel(`from port ${PORT[id]}`);
              lines[id] = true;
              last = id;
              draw();
              flash(id, "ok");
              k.door("router", true);
            },
          },
        });
        k.door("router", false);
        k.say(wrote(WHO[id], PORT[id]), "ok");
        k.suggest("reply");
      };
      k.on("laptop", out("laptop"));
      k.on("tv", out("tv"));
      k.on("reply", async () => {
        flash();
        k.say("The website sends a packet to the router.");
        if (!last) {
          await k.send(["site", "router"], "to port 4001", { drop: true });
          k.say(NOLINE, "no");
          return k.suggest("laptop");
        }
        flash(last, "ok");
        k.door("router", true);
        await k.send(["site", "router", last], `to port ${PORT[last]}`, { pass: { router: (relabel) => relabel(`for ${WHO[last]}`) } });
        k.door("router", false);
        k.say(`It got in. The router looked up port ${PORT[last]}, found the ${WHO[last]}, and passed the reply on. Now try the stranger.`, "ok");
        k.suggest("stranger");
      });
      k.on("stranger", async () => {
        flash();
        k.say("A stranger sends a packet to the router.");
        await k.send(["stranger", "router"], `to port ${PORT[last] || 4001}`, { drop: true });
        if (last) flash(last, "no");
        k.say(last ? strange(PORT[last]) : NOLINE, "no");
        k.suggest(last ? "tv" : "laptop");
      });
      draw();
      k.suggest("laptop");
      k.say("The notebook is empty, so the door is closed to everyone outside.");
    },

    /* ---------- 2. the cost of a detour ---------- */
    detour(fig) {
      const places = {
        "New York": [40.71, -74.01], Boston: [42.36, -71.06], "San Francisco": [37.77, -122.42], London: [51.51, -0.13],
        Paris: [48.86, 2.35], "São Paulo": [-23.55, -46.63], Bangalore: [12.97, 77.59], Tokyo: [35.68, 139.69], Sydney: [-33.87, 151.21],
      };
      const servers = { Virginia: [39.04, -77.49], Paris: places.Paris, "São Paulo": places["São Paulo"], Tokyo: places.Tokyo };
      const opts = (pick) => Object.keys(places).map((n) => `<option${n === pick ? " selected" : ""}>${n}</option>`).join("");
      const bar = (id, name, legs) =>
        `<div class="bar"><span><strong>${name}</strong><b data-t="${id}"></b></span><div class="legs ${id}">${"<i></i>".repeat(legs)}</div><small data-w="${id}"></small></div>`;
      fig.innerHTML = `${head("How long is the detour?", "Pick a server, and watch how far one tap has to travel before you see the result.")}
        <div class="field">Server<div class="row">${Object.keys(servers).map((n) => `<button data-server="${n}">${n}</button>`).join("")}</div></div>
        <div class="two"><label>iPhone<select data-s="phone">${opts("Boston")}</select></label><label>Mac<select data-s="mac">${opts("New York")}</select></label></div>
        <div class="bars">${bar("relay", "Through the server", 4)}${bar("direct", "Direct", 2)}</div>
        ${SAY("Every tap waits at least 888 ms longer, because it goes by way of São Paulo.", "This server is almost on the way, so the detour costs very little.")}`;
      const k = kit(fig);
      let server = "Paris";
      const rad = Math.PI / 180;
      const km = ([a, b], [c, d]) =>
        12742 * Math.asin(Math.sqrt(Math.sin(((c - a) * rad) / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2));
      const draw = () => {
        const [m, p] = ["mac", "phone"].map((n) => k.$(`[data-s="${n}"]`).value);
        const M = places[m], P = places[p];
        // One way, with light in fiber covering about 200 km per ms.
        const legs = (S) => [km(P, S) / 200, km(S, M) / 200, km(M, S) / 200, km(S, P) / 200];
        const sum = (a) => a.reduce((x, y) => x + y, 0);
        const t = { relay: legs(servers[server]), direct: [km(P, M) / 200, km(M, P) / 200] };
        // The scale only depends on the two devices, so changing the server really changes the bar.
        const max = Math.max(...Object.values(servers).map((S) => sum(legs(S))));
        for (const n of ["relay", "direct"]) {
          const ms = sum(t[n]);
          k.$(`[data-t="${n}"]`).textContent = ms < 1 ? "under 1 ms" : `${Math.round(ms)} ms`;
          fig.querySelectorAll(`.legs.${n} i`).forEach((el, i) => (el.style.width = `${(t[n][i] / max) * 100}%`));
        }
        k.$('[data-w="relay"]').textContent = `iPhone → ${server} → Mac → ${server} → iPhone`;
        k.$('[data-w="direct"]').textContent = "iPhone → Mac → iPhone";
        fig.querySelectorAll("[data-server]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.server === server));
        const extra = Math.round(sum(t.relay) - sum(t.direct));
        k.say(extra < 3 ? "This server is almost on the way, so the detour costs very little." : `Every tap waits at least ${extra} ms longer, because it goes by way of ${server}.`);
      };
      fig.addEventListener("change", draw);
      fig.addEventListener("click", (e) => {
        const b = e.target.closest("[data-server]");
        if (!b) return;
        server = b.dataset.server;
        draw();
      });
      draw();
    },

    /* ---------- 3. ask real STUN servers from this browser ---------- */
    whoami(fig) {
      fig.innerHTML = `${head("What does the internet call you?", "This one is real. Pressing the button makes your browser ask two public servers, run by Cloudflare and Google. This page doesn't save or send the answer anywhere.")}
        <div class="answer" role="status"><p>Your address will show up here.</p></div>
        <div class="row"><button class="next" data-do="ask">Ask for my address</button></div>`;
      const k = kit(fig);
      const show = (html) => (k.$(".answer").innerHTML = html);
      k.on("ask", async () => {
        if (!window.RTCPeerConnection) return show("This browser doesn't have WebRTC (the feature this uses), so it can't ask.");
        show("<p>Asking Cloudflare and Google. This takes about 3 seconds.</p>");
        k.$("button").disabled = true;
        // The ports one connection is seen from. Browsers often never say they're done, so stop on a timer.
        const ask = async (...urls) => {
          const pc = new RTCPeerConnection({ iceServers: urls.map((u) => ({ urls: `stun:${u}` })) });
          const seen = [];
          pc.onicecandidate = ({ candidate }) => {
            const f = (candidate?.candidate || "").split(" ");
            if (f[7] === "srflx" && f[2].toLowerCase() === "udp") seen.push({ ip: f[4], port: f[5] });
          };
          pc.createDataChannel("x");
          await pc.setLocalDescription(await pc.createOffer());
          await sleep(3000);
          pc.close();
          return seen;
        };
        const A = "stun.cloudflare.com:3478", B = "stun.l.google.com:19302";
        try {
          // Each server alone shows that it answers. Both at once shows whether they see the same port.
          const [a, b, pair] = await Promise.all([ask(A), ask(B), ask(A, B)]);
          const isV4 = (x) => !x.ip.includes(":");
          const me = pair.find(isV4) || a.find(isV4) || b.find(isV4) || pair[0] || a[0] || b[0];
          if (!me) return show("No answer came back. Your network, browser or an extension is probably blocking this kind of request.");
          const ports = new Set(pair.filter((x) => x.ip === me.ip).map((x) => x.port));
          let verdict;
          if (!isV4(me)) verdict = "That's an IPv6 address. Those usually aren't shared, so there's often no port swapping to work around.";
          else if (ports.size > 1) verdict = `The two servers saw different ports (${[...ports].join(" and ")}). Your network may hand out a new port per destination, which makes hole punching hard. More on that below.`;
          else if (ports.size && a.some(isV4) && b.some(isV4)) verdict = "Both servers appear to have seen the same port, so hole punching has a good chance from where you are.";
          else verdict = "Only one of the two servers answered, so I can't tell whether your router keeps the same port for everyone.";
          show(`<b class="big"></b><p>The first part is your address, usually shared by everything on your network. The last number is the port picked for this page.</p><p>${verdict}</p>`);
          k.$(".big").textContent = isV4(me) ? `${me.ip}:${me.port}` : `[${me.ip}]:${me.port}`;
        } catch {
          show("Your browser refused to make this kind of request.");
        } finally {
          k.$("button").textContent = "Ask again";
          k.$("button").disabled = false;
        }
      });
    },

    /* ---------- 4. punch it yourself ---------- */
    punch(fig) {
      const refused = (me, o) => `<b>Refused, but look at the ${NAME[me]}'s router.</b> Its door opened on the way out, because it now expects an answer from the ${NAME[o]}. That's the hole. Send from the ${NAME[o]} next.`;
      const again = (me, o) => `<b>Still refused.</b> The ${NAME[me]} can send all day, but only the ${NAME[o]} can open the ${NAME[o]}'s router. Send from the ${NAME[o]}.`;
      const inside = (me, o) => `<b>It got in!</b> The ${NAME[me]}'s packet used the door the ${NAME[o]} had already opened, and opened its own on the way out. Now either side can send.`;
      fig.innerHTML = `${head("Punch a hole yourself", "Each side already knows the other's address. Get a packet all the way across.")}
        ${PATH()}${SAY(refused("phone", "mac"), again("phone", "mac"), inside("phone", "mac"))}
        <div class="row"><button class="mac" data-do="mac">Mac sends</button><button class="phone" data-do="phone">iPhone sends</button><button data-do="wait">Say nothing for 5 minutes</button></div>`;
      const k = kit(fig, EDGES);
      const open = { mac: false, phone: false };
      const draw = () => {
        both((s) => {
          k.door(`${s}r`, open[s]);
          k.note(`${s}r`, open[s] ? `Lets the ${NAME[OTHER[s]]} in` : "Lets nobody in", open[s] ? "ok" : "no");
        });
        k.wire("macr phoner", open.mac && open.phone);
      };
      const go = (me) => async () => {
        const o = OTHER[me], fresh = !open[me], through = open[o];
        k.say(`The ${NAME[me]} sends a packet to the ${NAME[o]}.`);
        await k.send([me, `${me}r`, `${o}r`, ...(through ? [o] : [])], "hello", {
          who: me,
          drop: !through,
          pass: { [`${me}r`]: () => { open[me] = true; draw(); } },
        });
        if (!through) k.say((fresh ? refused : again)(me, o), "no");
        else k.say(fresh ? inside(me, o) : "Straight through, with no server in the middle.", "ok");
        k.suggest(...(through ? ["wait"] : [o]));
      };
      both((s) => k.on(s, go(s)));
      k.on("wait", async () => {
        k.clear();
        open.mac = open.phone = false;
        draw();
        k.say("Nobody spoke, so both routers erased their lines and the doors closed. A real app sends a tiny packet every few seconds to stop this happening.");
        k.suggest("mac", "phone");
      });
      draw();
      k.suggest("mac", "phone");
      k.say("Both doors are closed. Pick a side to go first.");
    },

    /* ---------- 5. the whole thing, step by step ---------- */
    steps(fig) {
      const M = ["mac", "macr", "server"], P = ["phone", "phoner", "server"];
      const rev = (a) => [...a].reverse();
      const pair = (fn) => Promise.all([fn("mac", M, 0), fn("phone", P, 500)]);
      // Each step: text, then what moves. What's true after each step is in state().
      const steps = [
        ["<b>The start.</b> Both devices are behind routers. Neither can reach the other, but both can reach the server.", async () => {}],
        ["<b>Both call the server.</b> They're sending outwards, so both routers allow it. They can already talk through the server, and the screen shows up right away.", () => pair((who, path, delay) => k.send(path, "hi", { who, delay }))],
        ["<b>Each asks “what's my address?”</b> The answer is the address and port its router picked. (I ask a public server for this part. It's drawn as one server here to keep it simple.)", async () => {
          await pair((who, path, delay) => k.send(path, "who am I?", { who, delay }));
          await pair((who, path, delay) => k.send(rev(path), who === "mac" ? "port 4001" : "port 7002", { who, delay }));
        }],
        ["<b>They swap addresses through the server.</b> Now the Mac knows where to aim, and so does the iPhone.", async () => {
          await k.send([...P, "macr", "mac"], "I'm at 7002", { who: "phone" });
          k.note("mac", "Aims for 7002");
          await k.send([...M, "phoner", "phone"], "I'm at 4001", { who: "mac" });
        }],
        ["<b>The iPhone sends straight to the Mac, and is refused.</b> That's expected. On the way out it opened its own router's door, so the Mac can now get in.", () =>
          k.send(["phone", "phoner", "macr"], "hello", { who: "phone", drop: true, pass: { phoner: () => open("phone") } })],
        ["<b>The Mac sends straight to the iPhone, and gets in.</b> The iPhone's door was already open, and now the Mac's is open too.", () =>
          k.send(["mac", "macr", "phoner", "phone"], "hello", { who: "mac", pass: { macr: () => open("mac") } })],
        ["<b>They're connected.</b> The screen (blue) and the taps (orange) move to the direct path. The server steps back, and stays around in case the direct path dies.", () =>
          Promise.all([0, 1, 2, 3, 4, 5].flatMap((n) => [
            k.send(["mac", "macr", "phoner", "phone"], "", { who: "mac", lane: -5, delay: 1 + n * 260 }),
            ...(n % 2 ? [] : [k.send(["phone", "phoner", "macr", "mac"], "", { who: "phone", lane: 5, delay: 1 + n * 260 })]),
          ]))],
      ];
      const END = steps.length - 1;
      fig.innerHTML = `${head("The whole thing, one step at a time", "Press Next to walk through a connection from the start.")}
        ${PATH(node("server", "server", "EC2 server"))}<div class="dots" aria-hidden="true">${"<i></i>".repeat(steps.length)}</div>${SAY(...steps.map((s) => s[0]))}
        <div class="row"><button data-do="back">Back</button><button data-do="next">Next</button><button data-do="replay">Replay step</button><span class="count"></span></div>`;
      const k = kit(fig, [...EDGES, "macr server", "phoner server"]);
      const open = (s, yes = true) => {
        k.door(`${s}r`, yes);
        k.note(`${s}r`, yes ? `Lets the ${NAME[OTHER[s]]} in` : "", "ok");
      };
      const state = (i) => {
        k.clear();
        open("phone", i >= 4);
        open("mac", i >= 5);
        k.note("mac", i >= 3 ? "Aims for 7002" : i === 2 ? "Is at 4001" : "");
        k.note("phone", i >= 3 ? "Aims for 4001" : i === 2 ? "Is at 7002" : "");
        k.wire("macr phoner", i === END);
        for (const r of ["macr", "phoner"]) k.wire(`${r} server`, i >= 1 && i < END);
        k.$('[data-node="server"]').classList.toggle("off", i === END);
      };
      let i = 0;
      const show = async () => {
        k.say(steps[i][0], i === END ? "ok" : "");
        k.$(".count").textContent = `Step ${i + 1} of ${steps.length}`;
        fig.querySelectorAll(".dots i").forEach((d, n) => d.classList.toggle("on", n <= i));
        k.$('[data-do="back"]').disabled = k.$('[data-do="replay"]').disabled = i === 0;
        k.$('[data-do="next"]').textContent = i === END ? "Start over" : "Next";
        // The last step moves onto the direct path first. The others earn their result.
        state(i === END ? i : Math.max(i - 1, 0));
        await steps[i][1]();
        if (![4].includes(i)) state(i);
      };
      const go = (d) => () => {
        i = (i + d + steps.length) % steps.length;
        return show();
      };
      k.on("next", go(1));
      k.on("back", go(-1));
      k.on("replay", go(0));
      k.suggest("next");
      show();
    },

    /* ---------- 6. who gets there first ---------- */
    race(fig) {
      const GOOD = "<b>It works.</b> The iPhone sent first, so its router's door was already open when the Mac's packet arrived.";
      const BAD = "<b>Too early.</b> The Mac's packet arrived while the iPhone's router was still closed. On the hotel network, the connection then failed.";
      fig.innerHTML = `${head("Who gets there first?", "This is the door on the iPhone's router. It opens when the iPhone sends. The Mac's packet has to arrive after that.")}
        <div class="lane"><div class="zone shut"><span>closed</span></div><div class="zone open"><span>open</span></div><i class="pin"></i><b class="flag">Mac's packet arrives</b></div>
        <div class="axis">${[[0, "0"], [100, "0.1 s"], [500, "0.5 s"], [1000, "1 s"], [2000, "2 s"]].map(([t, l]) => `<span data-at="${t}">${l}</span>`).join("")}</div>
        ${SAY(GOOD, BAD)}
        <div class="row"><button data-p="0,150">My first version</button><button data-p="600,2100">Message gets stuck</button><button data-p="600,150">Fixed</button></div>
        <div class="slide"><label>The Mac waits this long before sending <b data-v="wait"></b><input type="range" data-r="wait" min="0" max="2400" step="50" value="0"></label></div>
        <div class="slide"><label>The Mac's “I'm sending now” message takes this long to reach the iPhone <b data-v="msg"></b><input type="range" data-r="msg" min="50" max="2200" step="50" value="150"></label></div>`;
      const k = kit(fig);
      const FLIGHT = 40, MAX = 2800;
      const lane = k.$(".lane"), flag = k.$(".flag");
      // Stretched towards the start, where the interesting part is.
      const pos = (t) => Math.sqrt(t / MAX) * 100;
      fig.querySelectorAll("[data-at]").forEach((el) => (el.style.left = `${pos(+el.dataset.at)}%`));
      const draw = () => {
        const wait = +k.$('[data-r="wait"]').value, msg = +k.$('[data-r="msg"]').value;
        const ok = wait + FLIGHT > msg;
        k.$('[data-v="wait"]').textContent = `${wait} ms`;
        k.$('[data-v="msg"]').textContent = `${msg} ms`;
        k.$(".zone.shut").style.width = `${pos(msg)}%`;
        const x = (pos(wait + FLIGHT) / 100) * lane.clientWidth;
        k.$(".pin").style.transform = `translateX(${x}px)`;
        flag.style.transform = `translateX(${Math.min(Math.max(x - flag.offsetWidth / 2, 0), lane.clientWidth - flag.offsetWidth)}px)`;
        lane.classList.toggle("good", ok);
        k.say(ok ? GOOD : BAD, ok ? "ok" : "no");
        fig.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === `${wait},${msg}`));
      };
      fig.addEventListener("input", () => {
        lane.classList.remove("glide"); // follow the finger exactly
        draw();
      });
      fig.addEventListener("click", (e) => {
        const p = e.target.closest("[data-p]")?.dataset.p.split(",");
        if (!p) return;
        lane.classList.add("glide");
        k.$('[data-r="wait"]').value = p[0];
        k.$('[data-r="msg"]').value = p[1];
        draw();
      });
      new ResizeObserver(draw).observe(lane);
      draw();
    },

    /* ---------- 7. routers that change the port ---------- */
    strict(fig) {
      const told = { mac: 4001, phone: 7002 }, fresh = { mac: 5386, phone: 9417 };
      const FAIL = {
        phone: `<b>Refused.</b> The Mac aimed at ${told.phone}, but the iPhone's router had picked a new port, ${fresh.phone}, for talking to the Mac. This pair stays on the server.`,
        mac: `<b>Refused.</b> The iPhone's router was expecting the Mac from port ${told.mac}, but the Mac's router had picked a new one, ${fresh.mac}. This pair stays on the server.`,
        both: "<b>Refused.</b> Both routers picked new ports for each other, so both numbers that were passed on are wrong. This pair stays on the server.",
      };
      const pick = (s) =>
        `<div><b>${NAME[s]}'s router</b><div class="row"><button data-k="${s}" data-strict="0">Same port for everyone</button><button data-k="${s}" data-strict="1">New port each time</button></div></div>`;
      fig.innerHTML = `${head("Mix and match routers", "Choose how each router behaves, then try to connect.")}
        <div class="pick">${pick("mac")}${pick("phone")}</div>${PATH()}${SAY(...Object.values(FAIL))}
        <div class="row"><button data-do="try">Try to connect</button></div>`;
      const k = kit(fig, EDGES);
      const strict = { mac: false, phone: true };
      const reset = () => {
        k.clear();
        fig.querySelectorAll("[data-k]").forEach((b) => b.setAttribute("aria-pressed", strict[b.dataset.k] === (b.dataset.strict === "1")));
        both((s) => {
          k.note(`${s}r`, `told: ${told[s]}<br>used: ?`);
          k.door(`${s}r`, false);
        });
        k.wire("macr phoner", false);
        k.suggest("try");
        k.say("Each side asked a server for its port, and told the other side. Will that be the port it really uses?");
      };
      fig.addEventListener("click", (e) => {
        const b = e.target.closest("[data-k]");
        if (!b) return;
        k.start(async () => {
          strict[b.dataset.k] = b.dataset.strict === "1";
          reset();
        });
      });
      k.on("try", async () => {
        reset();
        const works = !strict.mac && !strict.phone;
        const used = (s) => ({ [`${s}r`]: () => {
          k.note(`${s}r`, `told: ${told[s]}<br>used: ${strict[s] ? fresh[s] : told[s]}`, strict[s] ? "no" : "ok");
          if (works) k.door(`${s}r`, true);
        } });
        k.say("The iPhone goes first, and expects to be refused.");
        await k.send(["phone", "phoner", "macr"], `to ${told.mac}`, { who: "phone", drop: true, pass: used("phone") });
        await k.tween(500);
        k.say("Now the Mac sends to the port it was told.");
        await k.send(["mac", "macr", "phoner", ...(works ? ["phone"] : [])], `to ${told.phone}`, { who: "mac", drop: !works, pass: used("mac") });
        if (works) {
          k.wire("macr phoner", true);
          return k.say("<b>Connected.</b> The port each side was told is the port the other side really used.", "ok");
        }
        await k.tween(500);
        k.say("The iPhone tries again, now that the Mac has sent something.");
        await k.send(["phone", "phoner", "macr"], `to ${told.mac}`, { who: "phone", drop: true });
        k.say(FAIL[strict.mac && strict.phone ? "both" : strict.mac ? "mac" : "phone"], "no");
      });
      reset();
    },

    /* ---------- 8. guessing the port ---------- */
    guess(fig) {
      const W = 336, H = 192, N = W * H, HOLES = 256, S = 3; // 64,512 ports: 1024 to 65535. S: canvas pixels per port.
      const found = (n, port) => `<b>Hit after ${n} guesses,</b> on port ${port}. The orange dots are the open ports it missed. Play a few rounds and your average should drift towards 252.`;
      fig.innerHTML = `${head("Guess the port", "This box holds all 64,512 ports. The iPhone has opened 256 of them, and the Mac doesn't know which.")}
        <canvas width="${W * S}" height="${H * S}" role="img" aria-label="A field of 64,512 ports, filling up with random guesses"></canvas>
        <div class="facts"><div><b data-f="sent">0</b><span>guesses this round</span></div><div><b data-f="odds">0%</b><span>chance of a hit by now</span></div><div><b data-f="avg">–</b><span data-f="rounds">your average</span></div></div>
        ${SAY(found("1,888", 65535))}
        <div class="row"><button data-do="all">Guess until it hits</button><button data-do="some">Send 20 guesses</button></div>`;
      const k = kit(fig);
      const ctx = k.$("canvas").getContext("2d");
      const past = [];
      let holes, sent, hit;
      const color = (v) => getComputedStyle(fig).getPropertyValue(v).trim();
      const dot = (p, c, r) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(((p % W) + 0.5) * S, (Math.floor(p / W) + 0.5) * S, r * S, 0, 7);
        ctx.fill();
      };
      const facts = () => {
        k.$('[data-f="sent"]').textContent = sent.toLocaleString("en-US");
        const odds = 100 * (1 - (1 - HOLES / N) ** sent);
        k.$('[data-f="odds"]').textContent = odds > 99 ? "over 99%" : `${Math.round(odds)}%`;
        if (past.length) {
          k.$('[data-f="avg"]').textContent = Math.round(past.reduce((a, b) => a + b, 0) / past.length).toLocaleString("en-US");
          k.$('[data-f="rounds"]').textContent = `your average, ${past.length} round${past.length > 1 ? "s" : ""}`;
        }
      };
      const reset = () => {
        holes = new Set();
        while (holes.size < HOLES) holes.add(Math.floor(Math.random() * N));
        sent = 0;
        hit = null;
        ctx.clearRect(0, 0, W * S, H * S);
        facts();
      };
      const one = () => {
        const p = Math.floor(Math.random() * N);
        sent++;
        dot(p, color("--mac"), 1.4);
        if (holes.has(p)) hit = p;
      };
      // A few guesses per frame, up to max or the first hit.
      const guess = async (max) => {
        if (hit !== null) reset();
        k.say("The Mac is guessing. The open ports stay hidden until one is hit.");
        for (let left = max; left > 0 && hit === null; ) {
          for (let i = 0; i < 3 && left > 0 && hit === null; i++, left--) one();
          facts();
          if (!k.skipping()) await k.tween(16);
        }
        if (hit === null) return k.say(`${sent.toLocaleString("en-US")} guesses, and nothing yet.`);
        past.push(sent);
        facts();
        for (const h of holes) dot(h, color("--phone"), 1.4);
        dot(hit, color("--bg"), 7);
        dot(hit, color("--ok"), 5.5);
        k.$('[data-do="all"]').textContent = "Play another round";
        k.say(found(sent.toLocaleString("en-US"), hit + 1024), "ok");
      };
      k.on("some", () => guess(20));
      k.on("all", () => guess(Infinity));
      k.suggest("all");
      reset();
      k.say("The open ports stay hidden until one is hit.");
    },
  };

  for (const fig of document.querySelectorAll(".demo[data-demo]")) demos[fig.dataset.demo](fig);
})();

/* Interactive figures for the UDP hole punching post.
   Each <figure class="demo" data-demo="name"> in the post is filled in by demos[name]. */
(() => {
  "use strict";
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- pixel icons: one character per pixel ---------- */
  const INK = { k: "#2b1a12", w: "#fff8e6", b: "#5aa9e6", g: "#9a948a", o: "#ffb35c", r: "#cf3b2e", n: "#56b870" };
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
      .flatMap((row, y) => [...row].map((c, x) => (INK[c] ? `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${INK[c]}"/>` : "")))
      .join("")}</svg>`;
  const node = (id, art, name, small = "") =>
    `<div class="node ${id}" data-node="${id}">${icon(art)}<span>${name}<small>${small}</small></span></div>`;

  /* ---------- helpers shared by the figures ---------- */
  function kit(fig) {
    const $ = (s) => fig.querySelector(s);
    const say = (text, tone = "") => {
      const el = $(".say");
      el.className = `say ${tone}`;
      el.innerHTML = text;
    };
    const at = (id) => {
      const s = $(".stage").getBoundingClientRect();
      const n = $(`[data-node="${id}"] svg`).getBoundingClientRect();
      return [n.left - s.left + n.width / 2, n.top - s.top + n.height / 2];
    };
    // Moves a labelled packet along nodes. drop: it's refused by the last one.
    async function send(ids, label, { who = "", drop = false, relabel } = {}) {
      const el = document.createElement("div");
      el.className = `packet ${who}`;
      el.textContent = label;
      $(".stage").append(el);
      const width = $(".stage").clientWidth;
      const place = (id) => {
        const [x, y] = at(id);
        const half = el.offsetWidth / 2;
        const left = Math.min(Math.max(x - half, 2), width - half * 2 - 2);
        return `translate(${left}px, ${y - el.offsetHeight / 2}px)`;
      };
      el.style.transform = place(ids[0]);
      for (let i = 1; i < ids.length; i++) {
        const to = place(ids[i]);
        if (still) await sleep(350);
        else await el.animate([{ transform: el.style.transform }, { transform: to }], { duration: 650, easing: "ease-in-out" }).finished;
        el.style.transform = to;
        if (relabel && i === 1) {
          el.textContent = relabel;
          el.style.transform = place(ids[i]);
          await sleep(300);
        }
      }
      if (drop) {
        el.classList.add("no");
        await sleep(750);
      } else {
        const n = $(`[data-node="${ids.at(-1)}"]`);
        n.classList.add("hit");
        setTimeout(() => n.classList.remove("hit"), 400);
        await sleep(120);
      }
      el.remove();
    }
    // One animation at a time per figure.
    let busy = false;
    const run = (fn) => async () => {
      if (busy) return;
      busy = true;
      fig.classList.add("busy");
      try {
        await fn();
      } finally {
        busy = false;
        fig.classList.remove("busy");
      }
    };
    const on = (name, fn) => $(`[data-do="${name}"]`).addEventListener("click", run(fn));
    // The dashed green line: a direct path between two nodes.
    const link = (a, b) => {
      $(".link")?.remove();
      if (!a) return;
      const [x1, y1] = at(a), [x2] = at(b);
      const el = document.createElement("div");
      el.className = "link";
      Object.assign(el.style, { left: `${x1}px`, top: `${y1}px`, width: `${x2 - x1}px` });
      $(".stage").append(el);
    };
    return { $, say, send, on, run, link };
  }
  const head = (title, hint) => `<h4>${title}</h4><p class="hint">${hint}</p>`;
  const SAY = `<p class="say" role="status"></p>`;
  const list = (items) => (items.length ? items.map((i) => `<li>${i}</li>`).join("") : "<li>Empty</li>");
  const PATH = (server = "") =>
    `<div class="stage path ${server ? "with-server" : ""}">${server}${node("mac", "mac", "Mac")}${node("macr", "router", "Mac's router")}${node("phoner", "router", "iPhone's router")}${node("phone", "phone", "iPhone")}</div>`;

  const demos = {
    /* ---------- 1. a router and its notebook ---------- */
    router(fig) {
      fig.innerHTML = `${head("One router, one notebook", "Send some packets out, then try to get in from outside.")}
        <div class="stage home">${node("laptop", "mac", "Laptop")}${node("router", "router", "Router", "203.0.113.5")}${node("site", "server", "Website")}${node("tv", "tv", "TV")}${node("stranger", "stranger", "Stranger")}</div>
        <div class="book"><b>The router's notebook</b><ul></ul></div>${SAY}
        <div class="row"><button data-do="laptop">Laptop sends</button><button data-do="tv">TV sends</button><button class="alt" data-do="reply">Website replies</button><button class="alt" data-do="stranger">Stranger sends</button></div>`;
      const k = kit(fig);
      const lines = {};
      let last = null;
      const draw = () => (k.$(".book ul").innerHTML = list(Object.values(lines).map((l) => `Port ${l.port} belongs to the ${l.name}. Let the website in.`)));
      const out = (id, name, port) => async () => {
        k.say(`The ${name} sends a packet to the website.`);
        await k.send([id, "router", "site"], `from ${name}`, { relabel: `from port ${port}` });
        lines[id] = { name, port };
        last = id;
        draw();
        k.say(`The router swapped the ${name}'s private address for its own, picked port ${port}, and wrote a line in the notebook. Now have the website reply.`, "ok");
      };
      k.on("laptop", out("laptop", "Laptop", 4001));
      k.on("tv", out("tv", "TV", 4002));
      k.on("reply", async () => {
        if (!last) {
          await k.send(["site", "router"], "to port 4001", { drop: true });
          return k.say("Nobody inside has sent anything to the website yet, so there's no line in the notebook. The router throws the packet away.", "no");
        }
        const l = lines[last];
        await k.send(["site", "router", last], `to port ${l.port}`);
        k.say(`The router looked up port ${l.port}, found the ${l.name}, and passed the reply in.`, "ok");
      });
      k.on("stranger", async () => {
        const l = last && lines[last];
        await k.send(["stranger", "router"], `to port ${l ? l.port : 4001}`, { drop: true });
        k.say(
          l
            ? `Port ${l.port} is in the notebook, but that line is for the website. Most routers check who is knocking, so the stranger is refused.`
            : "There's no line in the notebook for this. The router throws the packet away, and nobody inside ever knows.",
          "no"
        );
      });
      draw();
      k.say("The notebook starts empty.");
    },

    /* ---------- 2. the cost of a detour ---------- */
    detour(fig) {
      const places = {
        "New York": [40.71, -74.01], Boston: [42.36, -71.06], "San Francisco": [37.77, -122.42], London: [51.51, -0.13],
        Paris: [48.86, 2.35], "São Paulo": [-23.55, -46.63], Bangalore: [12.97, 77.59], Tokyo: [35.68, 139.69], Sydney: [-33.87, 151.21],
      };
      const servers = { "Northern Virginia": [39.04, -77.49], Paris: places.Paris, "São Paulo": places["São Paulo"], Tokyo: places.Tokyo };
      const opts = (o, pick) => Object.keys(o).map((n) => `<option${n === pick ? " selected" : ""}>${n}</option>`).join("");
      fig.innerHTML = `${head("How long is the detour?", "Move the three around and compare the two routes.")}
        <div class="three"><label>Mac<select data-s="mac">${opts(places, "New York")}</select></label><label>iPhone<select data-s="phone">${opts(places, "Boston")}</select></label><label>Server<select data-s="server">${opts(servers, "Paris")}</select></label></div>
        <div class="bars"><div class="bar"><span>Through the server <b data-t="relay"></b></span><i data-b="relay" style="background:var(--phone)"></i></div><div class="bar"><span>Direct <b data-t="direct"></b></span><i data-b="direct" style="background:var(--ok)"></i></div></div>${SAY}`;
      const k = kit(fig);
      const rad = Math.PI / 180;
      const km = ([a, b], [c, d]) =>
        12742 * Math.asin(Math.sqrt(Math.sin(((c - a) * rad) / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin(((d - b) * rad) / 2) ** 2));
      const draw = () => {
        const [m, p, s] = ["mac", "phone", "server"].map((n) => fig.querySelector(`[data-s="${n}"]`).value);
        const M = places[m], P = places[p], S = servers[s];
        // There and back, with light in fiber covering about 200 km per ms.
        const t = { direct: (2 * km(M, P)) / 200, relay: (2 * (km(M, S) + km(S, P))) / 200 };
        for (const n of ["direct", "relay"]) {
          k.$(`[data-t="${n}"]`).textContent = t[n] < 1 ? "under 1 ms" : `${Math.round(t[n])} ms`;
          k.$(`[data-b="${n}"]`).style.width = `${(t[n] / Math.max(t.relay, 1)) * 100}%`;
        }
        const extra = Math.round(t.relay - t.direct);
        k.say(extra < 3 ? "This server is almost on the way, so the detour costs very little." : `Every tap waits at least ${extra} ms longer, because it goes by way of ${s}.`);
      };
      fig.addEventListener("change", draw);
      draw();
    },

    /* ---------- 3. ask real STUN servers from this browser ---------- */
    whoami(fig) {
      fig.innerHTML = `${head("What does the internet call you?", "This one is real. Pressing the button makes your browser ask two public servers, run by Cloudflare and Google. This page doesn't save or send the answer anywhere.")}
        <div class="answer" role="status">Not asked yet.</div>
        <div class="row"><button data-do="ask">Ask for my address</button></div>`;
      const k = kit(fig);
      const show = (html) => (k.$(".answer").innerHTML = html);
      k.on("ask", async () => {
        if (!window.RTCPeerConnection) return show("This browser doesn't have WebRTC (the feature this uses), so it can't ask.");
        show("Asking…");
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
          const [a, b, both] = await Promise.all([ask(A), ask(B), ask(A, B)]);
          const isV4 = (x) => !x.ip.includes(":");
          const me = both.find(isV4) || a.find(isV4) || b.find(isV4) || both[0] || a[0] || b[0];
          if (!me) return show("No answer came back. Your network, browser or an extension is probably blocking this kind of request.");
          const ports = new Set(both.filter((x) => x.ip === me.ip).map((x) => x.port));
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
        }
      });
    },

    /* ---------- 4. punch it yourself ---------- */
    punch(fig) {
      fig.innerHTML = `${head("Punch a hole yourself", "Each side already knows the other's address. Get a packet all the way across.")}
        ${PATH()}<div class="books"><div class="book"><b>Mac's router</b><ul data-l="mac"></ul></div><div class="book"><b>iPhone's router</b><ul data-l="phone"></ul></div></div>${SAY}
        <div class="row"><button class="mac" data-do="mac">Mac sends</button><button class="phone" data-do="phone">iPhone sends</button><button class="alt" data-do="wait">Say nothing for 5 minutes</button></div>`;
      const k = kit(fig);
      const NAME = { mac: "Mac", phone: "iPhone" };
      const open = { mac: false, phone: false };
      const draw = () => {
        for (const s of ["mac", "phone"]) k.$(`[data-l="${s}"]`).innerHTML = list(open[s] ? [`Let the ${NAME[s === "mac" ? "phone" : "mac"]} in`] : []);
        k.link(...(open.mac && open.phone ? ["macr", "phoner"] : []));
      };
      const go = (me, other) => async () => {
        k.say(`The ${NAME[me]} sends a packet.`);
        const fresh = !open[me];
        const through = open[other];
        const trip = k.send(through ? [me, `${me}r`, `${other}r`, other] : [me, `${me}r`, `${other}r`], "hello", { who: me, drop: !through });
        await sleep(650);
        open[me] = true;
        k.$(`[data-l="${me}"]`).innerHTML = list([`Let the ${NAME[other]} in`]);
        await trip;
        draw();
        if (!through)
          k.say(
            fresh
              ? `The ${NAME[other]}'s router refused it. But look at the ${NAME[me]}'s router: on the way out, it wrote down that the ${NAME[other]} may answer. That line is the hole. Now send from the ${NAME[other]}.`
              : `Still refused. The ${NAME[me]} can send all day, but only the ${NAME[other]} can open the ${NAME[other]}'s router. Send from the ${NAME[other]}.`,
            "no"
          );
        else if (fresh) k.say(`It got in! The ${NAME[me]}'s packet went through the hole the ${NAME[other]} had already opened. Both routers now have a line, so either side can send.`, "ok");
        else k.say("Straight through, with no server in the middle.", "ok");
      };
      k.on("mac", go("mac", "phone"));
      k.on("phone", go("phone", "mac"));
      k.on("wait", async () => {
        open.mac = open.phone = false;
        draw();
        k.say("Nobody spoke, so both routers erased their lines and the holes closed. A real app sends a tiny packet every few seconds to stop this happening.");
      });
      draw();
      addEventListener("resize", draw);
      k.say("Both notebooks are empty. Pick a side to go first.");
    },

    /* ---------- 5. the whole thing, step by step ---------- */
    steps(fig) {
      fig.innerHTML = `${head("The whole thing, one step at a time", "Press Next to walk through a connection from the start.")}
        ${PATH(node("server", "server", "EC2 server"))}${SAY}
        <div class="row"><button class="alt" data-do="back">Back</button><button data-do="next">Next</button><span class="count"></span></div>`;
      const k = kit(fig);
      const M = ["mac", "macr", "server"], P = ["phone", "phoner", "server"];
      const rev = (a) => [...a].reverse();
      const steps = [
        ["Both devices are behind routers. Neither can reach the other, but both can reach the server.", async () => {}],
        ["<b>Both call the server.</b> They're sending outwards, so both routers allow it. The Mac and iPhone can already talk through the server, and the screen shows up right away.", async () => { await Promise.all([k.send(M, "hi", { who: "mac" }), k.send(P, "hi", { who: "phone" })]); }],
        ["<b>Each asks “what's my address?”</b> The answer is the address and port its router picked. (I ask a public server for this part. It's drawn as one server here to keep it simple.)", async () => {
          await Promise.all([k.send(M, "who am I?", { who: "mac" }), k.send(P, "who am I?", { who: "phone" })]);
          await Promise.all([k.send(rev(M), "port 4001", { who: "mac" }), k.send(rev(P), "port 7002", { who: "phone" })]);
        }],
        ["<b>They swap addresses through the server.</b> Now the Mac knows where to aim, and so does the iPhone.", async () => {
          await k.send([...P, "macr", "mac"], "I'm at 7002", { who: "phone" });
          await k.send([...M, "phoner", "phone"], "I'm at 4001", { who: "mac" });
        }],
        ["<b>The iPhone sends straight to the Mac.</b> The Mac's router refuses it. That's expected, because the iPhone's router now has a line that lets the Mac in.", async () => { await k.send(["phone", "phoner", "macr"], "hello", { who: "phone", drop: true }); }],
        ["<b>The Mac sends straight to the iPhone.</b> The iPhone's router finds the line and lets it in. The Mac's router now has a line too.", async () => { await k.send(["mac", "macr", "phoner", "phone"], "hello", { who: "mac" }); }],
        ["<b>They're connected.</b> The screen and the taps move to the direct path. The server steps back, and stays around in case the direct path dies.", async () => {
          await Promise.all([k.send(["mac", "macr", "phoner", "phone"], "screen", { who: "mac" }), k.send(["phone", "phoner", "macr", "mac"], "tap", { who: "phone" })]);
        }],
      ];
      let i = 0;
      const paint = () => {
        k.say(steps[i][0], i === steps.length - 1 ? "ok" : "");
        k.$(".count").textContent = `Step ${i + 1} of ${steps.length}`;
        k.$('[data-do="back"]').disabled = i === 0;
        k.$('[data-do="next"]').textContent = i === steps.length - 1 ? "Start over" : "Next";
        k.$('[data-node="server"]').classList.toggle("off", i === steps.length - 1);
        k.link(...(i === steps.length - 1 ? ["macr", "phoner"] : []));
      };
      const go = (d) => async () => {
        i = (i + d + steps.length) % steps.length;
        paint();
        await steps[i][1]();
      };
      k.on("next", go(1));
      k.on("back", go(-1));
      addEventListener("resize", paint);
      paint();
    },

    /* ---------- 6. who gets there first ---------- */
    race(fig) {
      fig.innerHTML = `${head("Who gets there first?", "All of this happens at the iPhone's router. The iPhone's packet has to leave before the Mac's arrives.")}
        <div class="lane"><span class="phone">iPhone's packet<br>goes out</span><span class="mac">Mac's packet arrives</span></div><div class="axis"><span>0</span><span>2.5 seconds</span></div>${SAY}
        <div class="slide"><label>How long the Mac waits before sending <b data-v="wait"></b><input type="range" data-r="wait" min="0" max="2400" step="50" value="0"></label></div>
        <div class="slide"><label>How long the “I'm sending now” message takes to reach the iPhone <b data-v="msg"></b><input type="range" data-r="msg" min="50" max="2200" step="50" value="150"></label></div>
        <div class="row"><button class="alt" data-p="0,150">My first version</button><button class="alt" data-p="600,2100">Message gets stuck</button><button class="alt" data-p="600,150">Fixed</button></div>`;
      const k = kit(fig);
      const FLIGHT = 40, MAX = 2500;
      const put = (el, t) => {
        const flip = t > MAX * 0.6;
        el.classList.toggle("flip", flip);
        el.style.left = flip ? "auto" : `${(t / MAX) * 100}%`;
        el.style.right = flip ? `${100 - (t / MAX) * 100}%` : "auto";
      };
      const draw = () => {
        const wait = +k.$('[data-r="wait"]').value, msg = +k.$('[data-r="msg"]').value;
        k.$('[data-v="wait"]').textContent = `${wait} ms`;
        k.$('[data-v="msg"]').textContent = `${msg} ms`;
        put(k.$(".lane .phone"), msg);
        put(k.$(".lane .mac"), wait + FLIGHT);
        if (wait + FLIGHT > msg) k.say("The iPhone's packet goes out first, so its router is expecting the Mac. The hole works.", "ok");
        else k.say("The Mac's packet arrives first, at a router that has never heard of it. On the hotel network, the connection then failed.", "no");
        fig.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.p === `${wait},${msg}`));
      };
      fig.addEventListener("input", draw);
      fig.addEventListener("click", (e) => {
        const p = e.target.closest("[data-p]")?.dataset.p.split(",");
        if (!p) return;
        k.$('[data-r="wait"]').value = p[0];
        k.$('[data-r="msg"]').value = p[1];
        draw();
      });
      draw();
    },

    /* ---------- 7. routers that change the port ---------- */
    strict(fig) {
      const pick = (s, name) =>
        `<div><b>${name}'s router</b><div class="row"><button class="alt" data-k="${s}" data-strict="0">Same port for everyone</button><button class="alt" data-k="${s}" data-strict="1">New port each time</button></div></div>`;
      fig.innerHTML = `${head("Mix and match routers", "Choose how each router behaves, then try to connect.")}
        <div class="pick">${pick("mac", "Mac")}${pick("phone", "iPhone")}</div>${PATH()}
        <div class="books"><div class="book"><b>Mac</b><ul data-l="mac"></ul></div><div class="book"><b>iPhone</b><ul data-l="phone"></ul></div></div>${SAY}
        <div class="row"><button data-do="try">Try to connect</button></div>`;
      const k = kit(fig);
      const strict = { mac: false, phone: true };
      const told = { mac: 4001, phone: 7002 }, other = { mac: 5386, phone: 9417 };
      const real = (s) => (strict[s] ? other[s] : told[s]);
      const reset = () => {
        fig.querySelectorAll("[data-k]").forEach((b) => b.setAttribute("aria-pressed", strict[b.dataset.k] === (b.dataset.strict === "1")));
        for (const s of ["mac", "phone"]) k.$(`[data-l="${s}"]`).innerHTML = list([`Told the other side: ${told[s]}`]);
        k.link();
        k.say("Each side has asked a server for its port and passed the answer on.");
      };
      fig.addEventListener("click", (e) => {
        const b = e.target.closest("[data-k]");
        if (!b || fig.classList.contains("busy")) return;
        strict[b.dataset.k] = b.dataset.strict === "1";
        reset();
      });
      k.on("try", async () => {
        reset();
        k.say("Both sides send to the port they were told.");
        await k.send(["phone", "phoner", "macr"], `to ${told.mac}`, { who: "phone", drop: true });
        k.$('[data-l="phone"]').innerHTML += `<li>Really sent from: ${real("phone")}</li>`;
        const works = !strict.mac && !strict.phone;
        await k.send(works ? ["mac", "macr", "phoner", "phone"] : ["mac", "macr", "phoner"], `to ${told.phone}`, { who: "mac", drop: !works });
        k.$('[data-l="mac"]').innerHTML += `<li>Really sent from: ${real("mac")}</li>`;
        if (works) {
          k.link("macr", "phoner");
          return k.say("Connected. The port each side was told is the port the other really used.", "ok");
        }
        await k.send(["phone", "phoner", "macr"], `to ${told.mac}`, { who: "phone", drop: true });
        const who = strict.mac && strict.phone ? "Both routers" : strict.mac ? "The Mac's router" : "The iPhone's router";
        k.say(`Refused. ${who} picked a new port for the new destination, so the port that was passed on is already wrong. This pair stays on the server.`, "no");
      });
      reset();
    },

    /* ---------- 8. guessing the port ---------- */
    guess(fig) {
      const W = 336, H = 192, N = W * H, HOLES = 256; // 64,512 ports: 1024 to 65535
      fig.innerHTML = `${head("Guess the port", "Every pixel is one of 64,512 ports. The iPhone has opened 256 of them, and the Mac doesn't know which.")}
        <canvas width="${W}" height="${H}" role="img" aria-label="A grid of 64,512 ports, filling up with random guesses"></canvas>
        <div class="facts"><div><b data-f="sent">0</b><span>guesses sent</span></div><div><b data-f="odds">0%</b><span>chance of a hit by now</span></div><div><b data-f="hit">None</b><span>open port found</span></div></div>${SAY}
        <div class="row"><button data-do="some">Send 20 guesses</button><button data-do="all">Keep going until it hits</button><button class="alt" data-do="new">New round</button></div>`;
      const k = kit(fig);
      const ctx = k.$("canvas").getContext("2d");
      let holes, sent, hit;
      const color = (v) => getComputedStyle(fig).getPropertyValue(v).trim();
      const dot = (p, c, r = 0) => {
        ctx.fillStyle = c;
        ctx.fillRect((p % W) - r, Math.floor(p / W) - r, 1 + r * 2, 1 + r * 2);
      };
      const facts = () => {
        k.$('[data-f="sent"]').textContent = sent.toLocaleString("en-US");
        const odds = 100 * (1 - (1 - HOLES / N) ** sent);
        k.$('[data-f="odds"]').textContent = `${odds > 99 ? Math.min(odds, 99.99).toFixed(2) : Math.round(odds)}%`;
        k.$('[data-f="hit"]').textContent = hit === null ? "None" : hit + 1024;
      };
      const reset = () => {
        holes = new Set();
        while (holes.size < HOLES) holes.add(Math.floor(Math.random() * N));
        sent = 0;
        hit = null;
        ctx.clearRect(0, 0, W, H);
        facts();
        k.say("The open ports are hidden until one is hit.");
      };
      const volley = () => {
        for (let i = 0; i < 20 && hit === null; i++) {
          const p = Math.floor(Math.random() * N);
          sent++;
          dot(p, color("--mac"), 1);
          if (holes.has(p)) hit = p;
        }
        facts();
        if (hit !== null) {
          for (const h of holes) dot(h, color("--phone"), 1);
          dot(hit, color("--ok"), 5);
          k.say(`Hit after ${sent.toLocaleString("en-US")} guesses. The green square is the open port it found, and the orange ones are the rest. Try a few rounds, the average is about 252.`, "ok");
        }
      };
      k.on("some", async () => {
        if (hit !== null) reset();
        volley();
        if (hit === null) k.say(`${sent.toLocaleString("en-US")} guesses, and nothing yet.`);
      });
      k.on("all", async () => {
        if (hit !== null) reset();
        while (hit === null) {
          volley();
          await sleep(50);
        }
      });
      k.on("new", async () => reset());
      reset();
    },
  };

  for (const fig of document.querySelectorAll(".demo[data-demo]")) demos[fig.dataset.demo](fig);
})();

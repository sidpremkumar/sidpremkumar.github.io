/* ============================================================
   macOS desktop — window manager, menus, dock, icons, boot
   ============================================================ */

(function () {
  "use strict";

  /* ----------------------------------------------------------
     Projects data (rendered into the Finder window)
  ---------------------------------------------------------- */
  var C = window.SITE_CONTENT;
  var PROJECTS = C.projects;

  var TRAFFIC_LIGHTS_HTML =
    '<div class="traffic-lights">' +
    '<button class="tl-close" aria-label="Close"><svg viewBox="0 0 8 8"><path d="M1.5 1.5 L6.5 6.5 M6.5 1.5 L1.5 6.5" stroke="rgba(0,0,0,0.5)" stroke-width="1.2" stroke-linecap="round"/></svg></button>' +
    '<button class="tl-min" aria-label="Minimize"><svg viewBox="0 0 8 8"><path d="M1.5 4 L6.5 4" stroke="rgba(0,0,0,0.5)" stroke-width="1.2" stroke-linecap="round"/></svg></button>' +
    '<button class="tl-zoom" aria-label="Zoom"><svg viewBox="0 0 8 8"><path d="M4 1.5 L4 6.5 M1.5 4 L6.5 4" stroke="rgba(0,0,0,0.5)" stroke-width="1.2" stroke-linecap="round"/></svg></button>' +
    "</div>";

  var isTouch = window.matchMedia("(pointer: coarse)").matches;
  var isSmallScreen = function () {
    return window.innerWidth < 700;
  };

  /* ----------------------------------------------------------
     Session state — open windows + icon positions persist in
     localStorage so returning visitors find things as they
     left them. Entries expire after STATE_TTL_MS.
  ---------------------------------------------------------- */
  var STATE_KEY = "sid-os-window-state";
  var STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

  function saveState() {
    try {
      var openWins = windows
        .filter(function (w) { return w.classList.contains("open"); })
        .sort(function (a, b) {
          return (+a.style.zIndex || 0) - (+b.style.zIndex || 0);
        })
        .map(function (w) {
          return {
            id: w.id,
            left: w.style.left,
            top: w.style.top,
            width: w.style.width,
            height: w.style.height,
            zoomed: w.dataset.zoomed || null,
          };
        });
      var icons = {};
      desktopIcons.forEach(function (i) {
        if (i.dataset.userMoved) {
          icons[i.dataset.open] = { left: i.style.left, top: i.style.top };
        }
      });
      localStorage.setItem(
        STATE_KEY,
        JSON.stringify({ ts: Date.now(), windows: openWins, icons: icons })
      );
    } catch (e) {
      /* storage unavailable — nothing to do */
    }
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STATE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.ts || Date.now() - s.ts > STATE_TTL_MS) {
        localStorage.removeItem(STATE_KEY);
        return null;
      }
      return s;
    } catch (e) {
      return null;
    }
  }

  /* ----------------------------------------------------------
     Boot screen
  ---------------------------------------------------------- */
  var bootScreen = document.getElementById("boot-screen");

  function dismissBoot() {
    if (!bootScreen) return;
    bootScreen.classList.add("fade-out");
    setTimeout(function () {
      if (bootScreen && bootScreen.parentNode)
        bootScreen.parentNode.removeChild(bootScreen);
      bootScreen = null;
    }, 500);
  }

  var BOOT_DURATION = 3400;
  var BOOT_MESSAGES = [
    "Booting Sid OS…",
    "Waking up the dog…",
    "Untangling ethernet cables…",
    "Asking Kubernetes nicely…",
    "Downloading more RAM…",
    "Polishing pixels…",
    "woof.",
  ];

  function dogJump() {
    var dog = document.getElementById("boot-dog");
    if (!dog || dog.classList.contains("jump")) return;
    dog.classList.add("jump");
    setTimeout(function () {
      dog.classList.remove("jump");
    }, 910);
  }

  if (sessionStorage.getItem("sid-os-booted")) {
    dismissBoot();
  } else {
    sessionStorage.setItem("sid-os-booted", "1");

    // Space / click / tap makes the dog jump. It clears every hydrant.
    bootScreen.addEventListener("pointerdown", dogJump);
    var bootKeyHandler = function (e) {
      if (!bootScreen) {
        document.removeEventListener("keydown", bootKeyHandler);
        return;
      }
      if (e.code === "Space" || e.key === " " || e.key === "ArrowUp") {
        e.preventDefault();
        dogJump();
      }
    };
    document.addEventListener("keydown", bootKeyHandler);

    // Auto-jump over each hydrant. Obstacles start at x=320 (scene edge)
    // and travel 380px over 2.4s, so they reach the dog's nose (~x=94)
    // about 1.43s into each cycle; jump a beat early so the apex lines up.
    var OBSTACLE_PERIOD = 2400;
    var OBSTACLE_CROSS = 1430;
    var JUMP_LEAD = 150;
    Array.prototype.forEach.call(
      document.querySelectorAll(".boot-obstacle"),
      function (ob) {
        var delay =
          (parseFloat(getComputedStyle(ob).animationDelay) || 0) * 1000;
        for (
          var t = delay + OBSTACLE_CROSS - JUMP_LEAD;
          t < BOOT_DURATION;
          t += OBSTACLE_PERIOD
        ) {
          if (t > 0) setTimeout(dogJump, t);
        }
      }
    );

    // Rotate the silly boot messages
    var msgIndex = 0;
    var msgTimer = setInterval(function () {
      var el = document.getElementById("boot-message");
      if (!el) {
        clearInterval(msgTimer);
        return;
      }
      msgIndex = Math.min(msgIndex + 1, BOOT_MESSAGES.length - 1);
      el.textContent = BOOT_MESSAGES[msgIndex];
    }, BOOT_DURATION / BOOT_MESSAGES.length);

    setTimeout(dismissBoot, BOOT_DURATION);
  }

  /* ----------------------------------------------------------
     Menu bar clock — "Mon Aug 3 9:41 AM"
  ---------------------------------------------------------- */
  var clockEl = document.getElementById("menubar-clock");
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  function updateClock() {
    var now = new Date();
    var h = now.getHours() % 12 || 12;
    var m = String(now.getMinutes()).padStart(2, "0");
    var ampm = now.getHours() >= 12 ? "PM" : "AM";
    clockEl.textContent = isSmallScreen()
      ? h + ":" + m + " " + ampm
      : DAYS[now.getDay()] + " " + MONTHS[now.getMonth()] + " " +
        now.getDate() + "  " + h + ":" + m + " " + ampm;
  }
  updateClock();
  setInterval(updateClock, 5000);

  /* ----------------------------------------------------------
     Menus
  ---------------------------------------------------------- */
  var menus = Array.prototype.slice.call(document.querySelectorAll("[data-menu]"));

  function closeAllMenus() {
    menus.forEach(function (m) {
      m.classList.remove("open");
    });
  }

  menus.forEach(function (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target.closest(".menu-item")) return;
      var wasOpen = menu.classList.contains("open");
      closeAllMenus();
      if (!wasOpen) menu.classList.add("open");
      e.stopPropagation();
    });

    menu.addEventListener("mouseenter", function () {
      if (menus.some(function (m) { return m.classList.contains("open"); })) {
        closeAllMenus();
        menu.classList.add("open");
      }
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-menu]")) closeAllMenus();
  });

  document.addEventListener("click", function (e) {
    var item = e.target.closest(".menu-item[data-action]");
    if (!item) return;
    closeAllMenus();
    runAction(item.getAttribute("data-action"));
    e.stopPropagation();
  });

  function runAction(action) {
    if (action.indexOf("open:") === 0) {
      openWindow("win-" + action.slice(5));
    } else if (action.indexOf("link:") === 0) {
      window.open(action.slice(5), "_blank", "noopener");
    } else if (action === "close-window") {
      if (activeWindow) closeWindow(activeWindow);
    } else if (action === "empty-trash") {
      showDialog(
        "The Trash cannot be emptied, because these memories are permanent.",
        "OK"
      );
    } else if (action === "restart") {
      sessionStorage.removeItem("sid-os-booted");
      try { localStorage.removeItem(STATE_KEY); } catch (e) {}
      window.location.reload();
    } else if (action === "shutdown") {
      showDialog(
        "You do not really want to shut down. There is more to explore on the desktop.",
        "Cancel"
      );
    }
  }

  /* ----------------------------------------------------------
     Dialogs
  ---------------------------------------------------------- */
  function showDialog(message, buttonLabel) {
    var existing = document.querySelector(".mac-dialog");
    if (existing) existing.remove();

    var dialog = document.createElement("div");
    dialog.className = "mac-dialog";
    dialog.innerHTML =
      "<div>" +
      message +
      "</div>" +
      '<div class="dialog-buttons"><button class="mac-btn default">' +
      (buttonLabel || "OK") +
      "</button></div>";
    document.body.appendChild(dialog);
    dialog.querySelector("button").addEventListener("click", function () {
      dialog.remove();
    });
    dialog.querySelector("button").focus();
  }

  /* ----------------------------------------------------------
     Desktop icon layout + selection + dragging
  ---------------------------------------------------------- */
  var desktop = document.getElementById("desktop");
  var desktopIcons = Array.prototype.slice.call(
    document.querySelectorAll(".desktop-icon")
  );

  function layoutIcons() {
    var iconW = isSmallScreen() ? 92 : 104;
    var iconH = isSmallScreen() ? 92 : 104;
    var deskH = desktop.clientHeight - 80; // keep clear of the dock
    var perColumn = Math.max(1, Math.floor((deskH - 20) / iconH));

    desktopIcons.forEach(function (icon) {
      if (icon.dataset.userMoved) return;
      if (icon.id === "trash-icon") {
        // Trash lives in the dock now; park the desktop one top-right below
        // the other icons' columns if it exists.
        icon.style.display = "none";
        return;
      }
      var slot = parseInt(icon.dataset.slot || "0", 10);
      var col = Math.floor(slot / perColumn);
      var row = slot % perColumn;
      icon.style.left = desktop.clientWidth - iconW * (col + 1) + "px";
      icon.style.top = 12 + row * iconH + "px";
    });
  }

  var savedState = loadState();
  if (savedState && savedState.icons) {
    desktopIcons.forEach(function (icon) {
      var p = savedState.icons[icon.dataset.open];
      if (p) {
        icon.dataset.userMoved = "1";
        icon.style.left =
          Math.min(parseInt(p.left, 10) || 0, desktop.clientWidth - 40) + "px";
        icon.style.top =
          Math.min(parseInt(p.top, 10) || 0, desktop.clientHeight - 40) + "px";
      }
    });
  }

  layoutIcons();
  window.addEventListener("resize", layoutIcons);

  function clearIconSelection() {
    desktopIcons.forEach(function (i) {
      i.classList.remove("selected");
    });
  }

  desktop.addEventListener("click", function (e) {
    if (e.target === desktop) clearIconSelection();
  });

  desktopIcons.forEach(function (icon) {
    var dragMoved = false;

    icon.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      clearIconSelection();
      icon.classList.add("selected");
      dragMoved = false;

      var startX = e.clientX;
      var startY = e.clientY;
      var origLeft = icon.offsetLeft;
      var origTop = icon.offsetTop;

      function onMove(ev) {
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) > 4) dragMoved = true;
        if (!dragMoved) return;
        icon.dataset.userMoved = "1";
        icon.style.left =
          Math.max(0, Math.min(desktop.clientWidth - 40, origLeft + dx)) + "px";
        icon.style.top =
          Math.max(0, Math.min(desktop.clientHeight - 40, origTop + dy)) + "px";
      }

      function onUp() {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        if (dragMoved) saveState();
        // On touch devices a plain tap opens the app.
        if (isTouch && !dragMoved) {
          openWindow("win-" + icon.dataset.open, icon);
        }
      }

      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });

    icon.addEventListener("dblclick", function () {
      openWindow("win-" + icon.dataset.open, icon);
    });
  });

  /* ----------------------------------------------------------
     Window manager
  ---------------------------------------------------------- */
  var windows = Array.prototype.slice.call(
    document.querySelectorAll("[data-window]")
  );
  var zCounter = 100;
  var activeWindow = null;
  var openCount = 0;
  var terminalStarted = false;

  function bringToFront(win) {
    zCounter += 1;
    win.style.zIndex = zCounter;
    windows.forEach(function (w) {
      w.classList.remove("active");
    });
    win.classList.add("active");
    activeWindow = win;
  }

  function defaultBounds(win) {
    if (isSmallScreen()) {
      return {
        left: 6,
        top: 8,
        width: desktop.clientWidth - 12,
        height: Math.round(desktop.clientHeight * 0.78),
      };
    }
    var sizes = {
      "win-about": { width: 540, height: 360 },
      "win-resume": { width: 640, height: 500 },
      "win-projects": { width: 760, height: 560 },
      "win-skills": { width: 640, height: 380 },
      "win-terminal": { width: 660, height: 430 },
      "win-browser": { width: 720, height: 520 },
      "win-trash": { width: 440, height: 250 },
    };
    var size = sizes[win.id] || { width: 540, height: 380 };
    size.width = Math.min(size.width, desktop.clientWidth - 24);
    size.height = Math.min(size.height, desktop.clientHeight - 90);
    var cascade = (openCount % 6) * 28;
    return {
      left:
        Math.max(12, (desktop.clientWidth - size.width) / 2 - 90 + cascade),
      top: Math.max(10, (desktop.clientHeight - size.height) / 2 - 50 + cascade),
      width: size.width,
      height: size.height,
    };
  }

  function openWindow(id, fromIcon) {
    var win = document.getElementById(id);
    if (!win) return;

    if (!win.classList.contains("open")) {
      var b = defaultBounds(win);
      win.style.left = b.left + "px";
      win.style.top = b.top + "px";
      win.style.width = b.width + "px";
      win.style.height = b.height + "px";
      win.classList.add("open", "opening");
      if (fromIcon) {
        var iconRect = fromIcon.getBoundingClientRect();
        var winRect = win.getBoundingClientRect();
        win.style.transformOrigin =
          iconRect.left - winRect.left + "px " +
          (iconRect.top - winRect.top) + "px";
      }
      setTimeout(function () {
        win.classList.remove("opening");
        win.style.transformOrigin = "";
      }, 240);
      openCount += 1;
    }

    bringToFront(win);
    updateDock();
    saveState();

    if (id === "win-terminal") startTerminal();
  }

  function closeWindow(win) {
    win.classList.remove("open", "active");
    if (activeWindow === win) activeWindow = null;
    // Hand focus to the topmost remaining window
    var top = null;
    windows.forEach(function (w) {
      if (!w.classList.contains("open")) return;
      if (!top || +w.style.zIndex > +top.style.zIndex) top = w;
    });
    if (top) bringToFront(top);
    updateDock();
    saveState();
  }

  function zoomWindow(win) {
    if (win.dataset.zoomed) {
      var prev = JSON.parse(win.dataset.zoomed);
      win.style.left = prev.left;
      win.style.top = prev.top;
      win.style.width = prev.width;
      win.style.height = prev.height;
      delete win.dataset.zoomed;
    } else {
      win.dataset.zoomed = JSON.stringify({
        left: win.style.left,
        top: win.style.top,
        width: win.style.width,
        height: win.style.height,
      });
      win.style.left = "8px";
      win.style.top = "8px";
      win.style.width = desktop.clientWidth - 16 + "px";
      win.style.height = desktop.clientHeight - 86 + "px";
    }
    saveState();
  }

  function wireWindow(win) {
    win.addEventListener("pointerdown", function () {
      bringToFront(win);
    });

    win.querySelector(".tl-close").addEventListener("click", function (e) {
      e.stopPropagation();
      closeWindow(win);
    });

    // Minimize behaves like close (reopen from the dock)
    win.querySelector(".tl-min").addEventListener("click", function (e) {
      e.stopPropagation();
      closeWindow(win);
    });

    win.querySelector(".tl-zoom").addEventListener("click", function (e) {
      e.stopPropagation();
      zoomWindow(win);
    });

    // Drag by title bar
    var titleBar = win.querySelector(".title-bar");
    titleBar.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button")) return;
      e.preventDefault();
      var startX = e.clientX;
      var startY = e.clientY;
      var origLeft = win.offsetLeft;
      var origTop = win.offsetTop;

      function onMove(ev) {
        var left = origLeft + (ev.clientX - startX);
        var top = origTop + (ev.clientY - startY);
        left = Math.max(-win.offsetWidth + 90, Math.min(desktop.clientWidth - 90, left));
        top = Math.max(0, Math.min(desktop.clientHeight - 34, top));
        win.style.left = left + "px";
        win.style.top = top + "px";
      }

      function onUp() {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        saveState();
      }

      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
    });

    // Resize grip
    var grip = win.querySelector(".resize-grip");
    if (grip) {
      grip.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        e.stopPropagation();
        bringToFront(win);
        var startX = e.clientX;
        var startY = e.clientY;
        var origW = win.offsetWidth;
        var origH = win.offsetHeight;

        function onMove(ev) {
          win.style.width =
            Math.max(280, origW + (ev.clientX - startX)) + "px";
          win.style.height =
            Math.max(160, origH + (ev.clientY - startY)) + "px";
        }

        function onUp() {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerup", onUp);
          saveState();
        }

        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
      });
    }
  }

  windows.forEach(wireWindow);

  /* ----------------------------------------------------------
     Dock
  ---------------------------------------------------------- */
  var dockItems = Array.prototype.slice.call(
    document.querySelectorAll(".dock-item[data-dock]")
  );

  dockItems.forEach(function (item) {
    item.addEventListener("click", function () {
      openWindow("win-" + item.dataset.dock, item);
    });
  });

  function updateDock() {
    dockItems.forEach(function (item) {
      var win = document.getElementById("win-" + item.dataset.dock);
      item.classList.toggle(
        "running",
        !!(win && win.classList.contains("open"))
      );
    });
  }

  /* ----------------------------------------------------------
     Render window content from SITE_CONTENT (content.js)
  ---------------------------------------------------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  function renderAbout() {
    var a = C.about;
    document.getElementById("about-pane").innerHTML =
      '<div class="about-layout">' +
      '<img src="' + a.photo + '" alt="' + esc(a.name) + '" class="retro-img">' +
      "<div>" +
      "<h2>" + esc(a.name) + "</h2>" +
      '<div class="about-meta">' +
      '<div><span class="label">System Software:</span> ' + esc(a.systemSoftware) + "</div>" +
      '<div><span class="label">Location:</span> ' + esc(a.location) + "</div>" +
      '<div><span class="label">Occupation:</span> ' + esc(a.occupation) + "</div>" +
      '<div><span class="label">Built-in Memory:</span> ' + esc(a.builtInMemory) + "</div>" +
      "</div>" +
      "<p>" + esc(a.bio) + "</p>" +
      '<div class="about-links">' +
      a.links
        .map(function (l) {
          return (
            '<a class="mac-btn' + (l.primary ? " default" : "") + '" href="' +
            l.url + '"' +
            (l.url.indexOf("mailto:") === 0 ? "" : ' target="_blank" rel="noopener"') +
            ">" + esc(l.label) + "</a>"
          );
        })
        .join("") +
      "</div></div></div>";
  }

  function renderResume() {
    document.getElementById("resume-pane").innerHTML =
      "<h2>Work History</h2>" +
      C.work
        .map(function (job, i) {
          return (
            (i > 0 ? '<div class="dotted-rule"></div>' : "") +
            '<div class="resume-job">' +
            '<img src="' + job.image + '" alt="' + esc(job.company) + '" class="retro-img">' +
            "<div>" +
            '<h3 style="margin-top:0">' + esc(job.title) + " — " + esc(job.company) + "</h3>" +
            '<div class="resume-job-meta">' +
            esc(job.location) + " · " + esc(job.period) +
            (job.extra ? " · " + esc(job.extra) : "") +
            "</div></div></div>" +
            "<ul>" +
            job.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") +
            "</ul>"
          );
        })
        .join("");
  }

  function renderSkills() {
    document.getElementById("skills-pane").innerHTML =
      '<div class="skills-columns">' +
      C.skills
        .map(function (group) {
          return (
            "<div><h3 style=\"margin-top:0\">" + esc(group.category) + "</h3><ul>" +
            group.items.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") +
            "</ul></div>"
          );
        })
        .join("") +
      "</div>";
  }

  function renderBrowser() {
    document.getElementById("browser-pane").innerHTML =
      '<div class="browser-page">' +
      "<h1>Writing</h1>" +
      '<p class="browser-subtitle">Posts aggregated from everywhere I write, newest first.</p>' +
      window
        .getWritingByDate()
        .map(function (post) {
          return (
            '<a class="post-card" href="' + post.url + '" target="_blank" rel="noopener">' +
            '<div class="post-card-title">' + esc(post.title) + "</div>" +
            '<div class="post-card-desc">' + esc(post.description || "") + "</div>" +
            '<div class="post-card-meta">' +
            '<span class="post-site-dot" style="background:' + post.color + '"></span>' +
            esc(post.date) + " · " + esc(post.domain) +
            "</div>" +
            "</a>"
          );
        })
        .join("") +
      '<div class="post-all-footer">' +
      C.writing
        .filter(function (g) { return g.allPostsUrl; })
        .map(function (g) {
          return (
            '<a class="post-all-link" href="' + g.allPostsUrl +
            '" target="_blank" rel="noopener">All posts on ' + esc(g.site) + " →</a>"
          );
        })
        .join("") +
      "</div></div>";
  }

  renderAbout();
  renderResume();
  renderSkills();
  renderBrowser();

  /* ----------------------------------------------------------
     Projects window — rich cards from SITE_CONTENT
  ---------------------------------------------------------- */
  var LANG_COLORS = {
    Python: "#3572A5",
    Go: "#00ADD8",
    Swift: "#F05138",
    TypeScript: "#3178C6",
    JavaScript: "#F1E05A",
    "C#": "#178600",
  };

  function renderProjects() {
    document.getElementById("projects-header").textContent =
      PROJECTS.length + " projects";
    document.getElementById("projects-grid").innerHTML = PROJECTS.map(
      function (p) {
        // Prefer the README demo image, then GitHub's OG card, then a tile.
        var ogImg = p.repo
          ? "https://opengraph.githubassets.com/1/" + p.repo
          : null;
        var img = p.image || ogImg;
        return (
          '<a class="project-card" href="' + p.url + '" target="_blank" rel="noopener">' +
          (img
            ? '<div class="project-card-img"><img src="' + img + '" alt="' + esc(p.name) + '"' +
              (p.image && ogImg && p.image !== ogImg ? ' data-og="' + ogImg + '"' : "") +
              ' loading="lazy"></div>'
            : '<div class="project-card-img project-card-img-fallback"><span>' + esc(p.name) + "</span></div>") +
          '<div class="project-card-body">' +
          '<div class="project-card-title">' + esc(p.name) + "</div>" +
          '<div class="project-card-desc">' + esc(p.description || "") + "</div>" +
          '<div class="project-card-meta">' +
          (p.lang
            ? '<span class="lang-dot" style="background:' +
              (LANG_COLORS[p.lang] || "#8e8e93") + '"></span>' + esc(p.lang)
            : "") +
          (p.stars ? '<span class="project-stars">\u2605 ' + esc(p.stars) + "</span>" : "") +
          "</div></div></a>"
        );
      }
    ).join("");
  }

  renderProjects();

  // Image fallback chain: README demo image -> GitHub OG card -> gradient tile.
  Array.prototype.forEach.call(
    document.querySelectorAll("#projects-grid .project-card-img img"),
    function (img) {
      img.addEventListener("error", function () {
        if (img.dataset.og && !img.dataset.triedOg) {
          img.dataset.triedOg = "1";
          img.src = img.dataset.og;
          return;
        }
        var wrap = img.closest(".project-card-img");
        if (!wrap) return;
        wrap.classList.add("project-card-img-fallback");
        var span = document.createElement("span");
        span.textContent = img.alt;
        wrap.innerHTML = "";
        wrap.appendChild(span);
      });
      // Handle images that already failed before this listener attached.
      if (img.complete && img.naturalWidth === 0) {
        img.dispatchEvent(new Event("error"));
      }
    }
  );

  /* ----------------------------------------------------------
     Terminal app (class defined in script.js)
  ---------------------------------------------------------- */
  function startTerminal() {
    if (terminalStarted) {
      var input = document.getElementById("terminal-input");
      if (input && !input.disabled) input.focus();
      return;
    }
    terminalStarted = true;
    window.terminal = new Terminal();
    window.terminal.initialize();
  }

  /* ----------------------------------------------------------
     Restore the previous session's windows, or open About on
     a fresh visit
  ---------------------------------------------------------- */
  function restoreState(s) {
    s.windows.forEach(function (saved) {
      var win = document.getElementById(saved.id);
      if (!win) return;
      openWindow(saved.id);
      if (!isSmallScreen() && saved.width) {
        var width = Math.min(
          parseInt(saved.width, 10) || win.offsetWidth,
          desktop.clientWidth - 16
        );
        var height = Math.min(
          parseInt(saved.height, 10) || win.offsetHeight,
          desktop.clientHeight - 20
        );
        win.style.width = width + "px";
        win.style.height = height + "px";
        win.style.left =
          Math.max(
            0,
            Math.min(parseInt(saved.left, 10) || 0, desktop.clientWidth - 90)
          ) + "px";
        win.style.top =
          Math.max(
            0,
            Math.min(parseInt(saved.top, 10) || 0, desktop.clientHeight - 34)
          ) + "px";
      }
      if (saved.zoomed) win.dataset.zoomed = saved.zoomed;
    });
    saveState();
  }

  if (savedState && savedState.windows) {
    setTimeout(function () {
      restoreState(savedState);
    }, bootScreen ? 1200 : 100);
  } else {
    setTimeout(function () {
      openWindow("win-about");
    }, bootScreen ? 1500 : 300);
  }
})();

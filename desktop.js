/* ============================================================
   macOS desktop — window manager, menus, dock, icons, boot
   ============================================================ */

(function () {
  "use strict";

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

  /* Two layouts share one DOM: "mac" (windows on a desktop) and "ios"
     (home screen, full-screen apps). The mode class on <html> is set by an
     inline script in index.html before first paint. */
  var root = document.documentElement;
  var MODE_KEY = "sid-os-mode";
  function isIOS() {
    return root.classList.contains("mode-ios");
  }

  /* ----------------------------------------------------------
     Session state — open windows + icon positions persist in
     localStorage so returning visitors find things as they
     left them. Entries expire after STATE_TTL_MS.
  ---------------------------------------------------------- */
  var STATE_KEY = "sid-os-window-state";
  var STATE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

  function saveState() {
    if (isIOS()) return;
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

  var iosTimeEl = document.getElementById("ios-time");

  function updateClock() {
    var now = new Date();
    var h = now.getHours() % 12 || 12;
    var m = String(now.getMinutes()).padStart(2, "0");
    var ampm = now.getHours() >= 12 ? "PM" : "AM";
    if (iosTimeEl) iosTimeEl.textContent = h + ":" + m;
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
    } else if (action.indexOf("mode:") === 0) {
      setMode(action.slice(5));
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
    if (isIOS()) return; // the home screen is a CSS grid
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
        if (isIOS()) return; // home-screen icons stay put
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
        if (isIOS()) {
          clearIconSelection(); // the click handler below opens the app
          return;
        }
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

    // iPhone view: a single tap opens the app.
    icon.addEventListener("click", function () {
      if (isIOS()) openWindow("win-" + icon.dataset.open, icon);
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
      "win-apps": { width: 680, height: 560 },
      "win-videos": { width: 820, height: 580 },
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

    if (isIOS()) {
      windows.forEach(function (w) {
        if (w !== win) hideWindow(w);
      });
    }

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
      }, 320);
      openCount += 1;
    }

    bringToFront(win);
    updateDock();
    saveState();

    if (id === "win-terminal") startTerminal();
  }

  function hideWindow(win) {
    win.classList.remove("open", "active");
    // Stop any inline video when its window closes
    var player = win.querySelector(".video-player");
    if (player) player.remove();
    if (activeWindow === win) activeWindow = null;
  }

  function closeAllWindows() {
    windows.forEach(hideWindow);
    updateDock();
  }

  function setMode(mode) {
    if (mode !== "ios" && mode !== "mac") return;
    if ((mode === "ios") === isIOS()) return;
    closeAllMenus();
    closeAllWindows();
    clearIconSelection();
    root.classList.toggle("mode-ios", mode === "ios");
    root.classList.toggle("mode-mac", mode === "mac");
    try {
      localStorage.setItem(MODE_KEY, mode);
    } catch (e) {
      /* storage unavailable — the choice just won't persist */
    }
    updateClock();
    if (mode === "mac") {
      layoutIcons();
      setTimeout(function () {
        openWindow("win-about");
      }, 150);
    }
  }

  function closeWindow(win) {
    hideWindow(win);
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

    var titleBar = win.querySelector(".title-bar");

    // iPhone view: "‹ Home" in the navigation bar (hidden in Mac view)
    var back = document.createElement("button");
    back.type = "button";
    back.className = "ios-back";
    back.setAttribute("aria-label", "Back to Home Screen");
    back.innerHTML =
      '<svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Home</span>';
    back.addEventListener("click", function (e) {
      e.stopPropagation();
      closeWindow(win);
    });
    titleBar.appendChild(back);

    // Drag by title bar
    titleBar.addEventListener("pointerdown", function (e) {
      if (isIOS() || e.target.closest("button")) return;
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
    // iPhone view: remember whether an app is up (and whether it is dark) so
    // the status bar, dock and home indicator can adapt.
    var openWin = windows.filter(function (w) {
      return w.classList.contains("open");
    })[0];
    root.classList.toggle("ios-app-open", !!openWin);
    root.classList.toggle("ios-app-dark", !!openWin && openWin.id === "win-terminal");
  }

  /* ----------------------------------------------------------
     iPhone view controls: home indicator, widget, mode switches
  ---------------------------------------------------------- */
  var homeIndicator = document.getElementById("ios-home-indicator");
  if (homeIndicator) {
    // A tap or an upward swipe on the home bar returns to the Home Screen.
    homeIndicator.addEventListener("pointerup", closeAllWindows);
  }

  var iosWidget = document.getElementById("ios-widget");
  if (iosWidget) {
    iosWidget.addEventListener("click", function () {
      openWindow("win-about", iosWidget);
    });
    iosWidget.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openWindow("win-about", iosWidget);
      }
    });
  }

  Array.prototype.forEach.call(
    document.querySelectorAll("[data-mode-switch]"),
    function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        setMode(btn.getAttribute("data-mode-switch"));
      });
    }
  );

  /* ----------------------------------------------------------
     Render window content from SITE_CONTENT (content.js)
  ---------------------------------------------------------- */
  var R = window.SiteRender;

  function render(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  render("about-pane", R.about(C));
  render("resume-pane", R.resume(C));
  render("skills-pane", R.skills(C));
  render("browser-pane", R.writing(C));
  render("apps-pane", R.apps(C));
  render("videos-pane", R.videos(C));
  render("projects-grid", R.projects(C));
  document.getElementById("projects-header").textContent =
    PROJECTS.length + " projects";
  document.getElementById("videos-header").textContent =
    C.videos.length + " videos";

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
        span.textContent = img.alt.replace(/ screenshot$/, "");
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
     Videos — clicking a card plays it inline in the window
     (cmd/ctrl-click still opens YouTube in a new tab)
  ---------------------------------------------------------- */
  var videosPane = document.getElementById("videos-pane");
  videosPane.addEventListener("click", function (e) {
    var card = e.target.closest("[data-video]");
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    var existing = videosPane.querySelector(".video-player");
    if (existing) existing.remove();
    var player = document.createElement("div");
    player.className = "video-player";
    player.innerHTML =
      '<div class="video-player-bar"><span></span>' +
      '<button class="mac-btn" type="button">Close</button></div>' +
      '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' +
      encodeURIComponent(card.dataset.video) +
      '?autoplay=1&rel=0" title="" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>';
    var title = card.querySelector(".video-title").textContent;
    player.querySelector("span").textContent = title;
    player.querySelector("iframe").title = title;
    player.querySelector("button").addEventListener("click", function () {
      player.remove();
    });
    videosPane.insertBefore(player, videosPane.querySelector(".video-grid"));
    videosPane.scrollTop = 0;
  });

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

  if (isIOS()) {
    // iPhone view always starts on the Home Screen.
  } else if (savedState && savedState.windows) {
    setTimeout(function () {
      restoreState(savedState);
    }, bootScreen ? 1200 : 100);
  } else {
    setTimeout(function () {
      openWindow("win-about");
    }, bootScreen ? 1500 : 300);
  }
})();

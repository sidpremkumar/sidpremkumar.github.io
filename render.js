/* ============================================================
   HTML renderers for every window, built from SITE_CONTENT.
   Shared by the browser (desktop.js) and by build.js, which
   pre-renders the same markup into index.html so crawlers see
   the full content without running JavaScript.
   ============================================================ */

(function (root) {
  "use strict";

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ext(url) {
    return /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : "";
  }

  var MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];

  function longDate(iso) {
    var p = iso.split("-");
    return MONTHS[+p[1] - 1] + " " + +p[2] + ", " + p[0];
  }

  function duration(sec) {
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }

  /* All posts across every site, flattened and sorted newest-first. */
  function writingByDate(C) {
    var flat = [];
    C.writing.forEach(function (g) {
      g.posts.forEach(function (post) {
        flat.push({
          title: post.title,
          date: post.date,
          url: post.url,
          description: post.description,
          site: g.site,
          domain: g.domain,
          color: g.color,
        });
      });
    });
    flat.sort(function (a, b) {
      return new Date(b.date) - new Date(a.date);
    });
    return flat;
  }

  var LANG_COLORS = {
    Python: "#3572A5",
    Go: "#00ADD8",
    Swift: "#F05138",
    TypeScript: "#3178C6",
    JavaScript: "#F1E05A",
    "C#": "#178600",
  };

  var R = {
    esc: esc,
    longDate: longDate,
    writingByDate: writingByDate,

    about: function (C) {
      var a = C.about;
      return (
        '<div class="about-layout">' +
        '<img src="' + a.photo + '" alt="Portrait of ' + esc(a.name) + '" class="retro-img" width="120" height="120">' +
        "<div>" +
        "<h1>" + esc(a.name) + "</h1>" +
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
              esc(l.url) + '"' + ext(l.url) +
              (l.url.indexOf("mailto:") === 0 ? "" : ' rel="me noopener"') +
              ">" + esc(l.label) + "</a>"
            );
          })
          .join("") +
        "</div></div></div>"
      );
    },

    resume: function (C) {
      return (
        "<h2>Work History</h2>" +
        C.work
          .map(function (job, i) {
            return (
              (i > 0 ? '<div class="dotted-rule"></div>' : "") +
              '<article class="resume-entry">' +
              '<div class="resume-job">' +
              '<img src="' + job.image + '" alt="' + esc(job.company) + ' logo" class="retro-img" width="44" height="44" loading="lazy">' +
              "<div>" +
              '<h3 style="margin-top:0">' + esc(job.title) + " — " +
              (job.url
                ? '<a href="' + esc(job.url) + '"' + ext(job.url) + ">" + esc(job.company) + "</a>"
                : esc(job.company)) +
              "</h3>" +
              '<div class="resume-job-meta">' +
              esc(job.location) + " · " +
              (job.start
                ? '<time datetime="' + job.start + '">' + esc(job.period) + "</time>"
                : esc(job.period)) +
              (job.extra ? " · " + esc(job.extra) : "") +
              "</div></div></div>" +
              "<ul>" +
              job.details.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") +
              "</ul>" +
              (job.link
                ? '<p class="resume-link">📰 <a href="' + esc(job.link.url) + '"' + ext(job.link.url) + ">" +
                  esc(job.link.label) + "</a></p>"
                : "") +
              "</article>"
            );
          })
          .join("")
      );
    },

    skills: function (C) {
      var s = C.skyline;
      return (
        "<h2>Skills</h2>" +
        (s
          ? '<figure class="skyline">' +
            '<a href="' + esc(s.href) + '" target="_blank" rel="noopener">' +
            '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" width="728" height="675" loading="lazy">' +
            "</a>" +
            "<figcaption>GitHub contributions over the last year and the languages I write, regenerated daily.</figcaption>" +
            "</figure>"
          : "") +
        '<div class="skills-columns">' +
        C.skills
          .map(function (group) {
            return (
              '<section><h3 style="margin-top:0">' + esc(group.category) + "</h3><ul>" +
              group.items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
              "</ul></section>"
            );
          })
          .join("") +
        "</div>"
      );
    },

    writing: function (C) {
      return (
        '<div class="browser-page">' +
        "<h2>Writing</h2>" +
        '<p class="browser-subtitle">Posts aggregated from everywhere I write, newest first. <a href="/blog/">Open my blog →</a></p>' +
        writingByDate(C)
          .map(function (post) {
            return (
              '<a class="post-card" href="' + esc(post.url) + '" target="_blank" rel="noopener">' +
              '<h3 class="post-card-title">' + esc(post.title) + "</h3>" +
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
              '<a class="post-all-link" href="' + esc(g.allPostsUrl) +
              '" target="_blank" rel="noopener">All posts on ' + esc(g.site) + " →</a>"
            );
          })
          .join("") +
        "</div></div>"
      );
    },

    projects: function (C) {
      return C.projects
        .map(function (p) {
          // Prefer the README demo image, then GitHub's OG card, then a tile.
          var ogImg = p.repo ? "https://opengraph.githubassets.com/1/" + p.repo : null;
          var img = p.image || ogImg;
          return (
            '<a class="project-card" href="' + esc(p.url) + '" target="_blank" rel="noopener">' +
            (img
              ? '<div class="project-card-img"><img src="' + esc(img) + '" alt="' + esc(p.name) + ' screenshot"' +
                (p.image && ogImg && p.image !== ogImg ? ' data-og="' + ogImg + '"' : "") +
                ' loading="lazy"></div>'
              : '<div class="project-card-img project-card-img-fallback"><span>' + esc(p.name) + "</span></div>") +
            '<div class="project-card-body">' +
            '<h3 class="project-card-title">' + esc(p.name) + "</h3>" +
            '<div class="project-card-desc">' + esc(p.description || "") + "</div>" +
            '<div class="project-card-meta">' +
            (p.lang
              ? '<span class="lang-dot" style="background:' +
                (LANG_COLORS[p.lang] || "#8e8e93") + '"></span>' + esc(p.lang)
              : "") +
            (p.stars ? '<span class="project-stars">★ ' + esc(p.stars) + "</span>" : "") +
            "</div></div></a>"
          );
        })
        .join("");
    },

    apps: function (C) {
      return (
        "<h2>Apps</h2>" +
        '<p class="browser-subtitle">Things I ship to the App Store.</p>' +
        C.apps
          .map(function (a) {
            return (
              '<article class="app-listing">' +
              '<div class="app-head">' +
              '<img class="app-icon" src="' + esc(a.icon) + '" alt="' + esc(a.name) + ' app icon" width="88" height="88">' +
              '<div class="app-head-text">' +
              "<h3>" + esc(a.name) + "</h3>" +
              '<div class="app-subtitle">' + esc(a.subtitle) + "</div>" +
              '<div class="app-meta">' + esc(a.category) + " · " + esc(a.platform) + " · " + esc(a.price) + "</div>" +
              '<div class="app-actions">' +
              '<a class="mac-btn default" href="' + esc(a.appStoreUrl) + '" target="_blank" rel="noopener">View on the App Store</a>' +
              (a.siteUrl ? '<a class="mac-btn" href="' + esc(a.siteUrl) + '">Website</a>' : "") +
              "</div></div></div>" +
              "<p>" + esc(a.description) + "</p>" +
              (a.screenshots && a.screenshots.length
                ? '<div class="app-shots">' +
                  a.screenshots
                    .map(function (s) {
                      return '<img src="' + esc(s.src) + '" alt="' + esc(s.alt) + '" loading="lazy">';
                    })
                    .join("") +
                  "</div>"
                : "") +
              (a.tech ? '<div class="app-meta">Built with ' + a.tech.map(esc).join(", ") + "</div>" : "") +
              "</article>"
            );
          })
          .join('<div class="dotted-rule"></div>')
      );
    },

    videos: function (C) {
      return (
        '<div class="videos-intro">' +
        "<h2>Videos</h2>" +
        '<p class="browser-subtitle">Short films, travel edits and FPV drone footage I shot and cut. ' +
        '<a href="' + esc(C.youtube.channel) + '" target="_blank" rel="noopener">Subscribe on YouTube →</a></p>' +
        "</div>" +
        '<div class="video-grid">' +
        C.videos
          .map(function (v) {
            var url = "https://www.youtube.com/watch?v=" + v.id;
            return (
              '<a class="video-card" href="' + url + '" target="_blank" rel="noopener" data-video="' + esc(v.id) + '">' +
              '<div class="video-thumb">' +
              '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg" alt="' + esc(v.title) + ' video thumbnail" loading="lazy">' +
              '<span class="video-duration">' + duration(v.seconds) + "</span>" +
              '<span class="video-play" aria-hidden="true"></span>' +
              "</div>" +
              '<h3 class="video-title">' + esc(v.title) + "</h3>" +
              '<time class="video-date" datetime="' + v.date + '">' + longDate(v.date) + "</time>" +
              "</a>"
            );
          })
          .join("") +
        "</div>"
      );
    },
  };

  if (typeof module !== "undefined" && module.exports) module.exports = R;
  else root.SiteRender = R;
})(typeof window !== "undefined" ? window : this);

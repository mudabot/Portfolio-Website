document.addEventListener("DOMContentLoaded", function () {
  // Publish the real header / sticky-nav heights as CSS variables so sticky
  // offsets and anchor scrolling stay correct at every screen size.
  const siteHeader = document.querySelector("header");
  const categoryNav = document.querySelector(".project-categories");
  const setLayoutVars = () => {
    const root = document.documentElement;
    if (siteHeader) {
      root.style.setProperty("--header-h", siteHeader.offsetHeight + "px");
    }
    if (categoryNav) {
      root.style.setProperty("--cat-nav-h", categoryNav.offsetHeight + "px");
    }
  };
  setLayoutVars();
  window.addEventListener("resize", setLayoutVars);
  window.addEventListener("load", setLayoutVars);

  // Theme toggle functionality
  const themeToggle = document.querySelector(".theme-toggle");

  if (themeToggle) {
    const body = document.body;

    // Check for saved theme preference
    const savedTheme = localStorage.getItem("theme");

    // Apply saved theme or system preference
    if (savedTheme) {
      body.classList.toggle("dark-theme", savedTheme === "dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      body.classList.toggle("dark-theme", prefersDark);
    }

    // Theme toggle click handler
    themeToggle.addEventListener("click", () => {
      body.classList.toggle("dark-theme");
      const currentTheme = body.classList.contains("dark-theme")
        ? "dark"
        : "light";
      localStorage.setItem("theme", currentTheme);
    });

    // Listen for system theme changes
    window
      .matchMedia("(prefers-color-scheme: dark)")
      .addEventListener("change", (e) => {
        if (!localStorage.getItem("theme")) {
          body.classList.toggle("dark-theme", e.matches);
        }
      });
  }

  // CV Preview functionality
  // Any link with id="download-cv" or class="cv-link" opens its own Google Drive
  // file in the popup (homepage CV button, About page resume button, etc.)
  document
    .querySelectorAll("#download-cv, .cv-link")
    .forEach((downloadLink) => {
      downloadLink.addEventListener("click", (e) => {
        e.preventDefault();
        if (document.querySelector(".popup")) return; // already open
        const iframe = document.createElement("iframe");
        iframe.src = downloadLink.href.replace(/\/view.*$/, "/preview");
        iframe.frameBorder = "0";

        const popup = document.createElement("div");
        popup.classList.add("popup");

        const closeButton = document.createElement("button");
        closeButton.classList.add("close-button");
        closeButton.textContent = "Close";

        popup.appendChild(closeButton);
        popup.appendChild(iframe);
        document.body.appendChild(popup);

        const onKey = (e) => {
          if (e.key === "Escape") closePopup();
        };
        const closePopup = () => {
          popup.remove();
          document.removeEventListener("keydown", onKey);
        };

        closeButton.addEventListener("click", closePopup);
        document.addEventListener("keydown", onKey);
      });
    });

  // Comment section functionality
  const commentLink = document.querySelector(".comment-link");
  const commentPopup = document.querySelector(".comment-popup");

  if (commentLink && commentPopup) {
    const closeCommentBtn = document.createElement("button");
    closeCommentBtn.innerHTML = "Close";
    closeCommentBtn.classList.add("comment-close-btn");
    commentPopup.appendChild(closeCommentBtn);

    commentLink.addEventListener("click", (e) => {
      e.preventDefault();
      commentPopup.style.display = "block";
    });

    const closeComment = () => {
      commentPopup.style.display = "none";
    };

    commentPopup.addEventListener("click", (e) => {
      if (e.target === commentPopup) closeComment();
    });

    closeCommentBtn.addEventListener("click", closeComment);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && commentPopup.style.display === "block") {
        closeComment();
      }
    });
  }

  // In your existing script.js, update the GitHub Calendar section:
  const calendarDiv = document.querySelector(".calendar");
  const username = "mudabot"; // Replace with your GitHub username

  if (calendarDiv) {
    fetch(`https://api.github.com/users/${username}/events`)
      .then((response) => {
        if (!response.ok) throw new Error("GitHub API request failed");
        return response.json();
      })
      .then((data) => {
        // Process the events data to create a contributions map
        const contributionsMap = new Map();
        const today = new Date();
        const oneYearAgo = new Date(
          today.getFullYear() - 1,
          today.getMonth(),
          today.getDate(),
        );

        // Initialize the past year's worth of dates
        for (
          let d = new Date(oneYearAgo);
          d <= today;
          d.setDate(d.getDate() + 1)
        ) {
          contributionsMap.set(d.toISOString().split("T")[0], 0);
        }

        // Count push events
        data.forEach((event) => {
          if (event.type === "PushEvent") {
            const date = event.created_at.split("T")[0];
            if (contributionsMap.has(date)) {
              contributionsMap.set(date, (contributionsMap.get(date) || 0) + 1);
            }
          }
        });

        // Convert to array and sort
        const contributions = Array.from(contributionsMap, ([date, count]) => ({
          date,
          count,
          level: count === 0 ? 0 : Math.min(Math.ceil(count / 2), 4),
        }));

        // Generate HTML
        const calendarHtml = contributions
          .map(
            (contribution) => `
                <div class="day" data-level="${contribution.level}">
                    <span class="date">${contribution.date}</span>
                    <span class="count">${contribution.count} contribution${contribution.count !== 1 ? "s" : ""}</span>
                </div>
            `,
          )
          .join("");

        calendarDiv.innerHTML = calendarHtml;
      })
      .catch((error) => {
        console.warn("GitHub Calendar:", error);
        calendarDiv.innerHTML = "<p>Failed to load GitHub contributions</p>";
      });
  }


  // Scoped gallery category filters (Career & Certificates on About page)
  document.querySelectorAll(".career-gallery").forEach((gallery) => {
    const filterButtons = gallery.querySelectorAll(".gallery-filters .filter-btn");
    const items = gallery.querySelectorAll(".career-grid .career-item");
    if (!filterButtons.length || !items.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        items.forEach((item) => {
          const match = filter === "all" || item.getAttribute("data-category") === filter;
          item.classList.toggle("is-hidden", !match);
        });
      });
    });
  });

  // CAREER-DRIVE-AUTOSYNC: auto-load career photos from portfolio-api
  const careerSection = document.getElementById("career-gallery");
  if (careerSection) {
    const careerApi = careerSection.getAttribute("data-api-url") || "";
    const grid = careerSection.querySelector(".career-grid");
    const filtersWrap = careerSection.querySelector(".gallery-filters");
    if (careerApi && grid && filtersWrap) {
      fetch(careerApi)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((data) => {
          const items = data.items || [];
          const categories = data.categories || [];
          if (!items.length) return;
          filtersWrap.innerHTML =
            `<button type="button" class="filter-btn active" data-filter="all" role="tab" aria-selected="true">All</button>` +
            categories.map((c) => {
              const label = c.charAt(0).toUpperCase() + c.slice(1);
              return `<button type="button" class="filter-btn" data-filter="${c}" role="tab" aria-selected="false">${label}</button>`;
            }).join("");
          grid.innerHTML = items.map((item) => {
            const catLabel = item.category.charAt(0).toUpperCase() + item.category.slice(1);
            return `
              <figure class="career-item" data-category="${item.category}">
                <img src="${item.thumb}" alt="${item.name}" loading="lazy">
                <figcaption><strong>${item.name}</strong><span>${catLabel}</span></figcaption>
              </figure>`;
          }).join("");
          const btns = filtersWrap.querySelectorAll(".filter-btn");
          const cards = grid.querySelectorAll(".career-item");
          btns.forEach((btn) => {
            btn.addEventListener("click", () => {
              const filter = btn.getAttribute("data-filter");
              btns.forEach((b) => {
                const isActive = b === btn;
                b.classList.toggle("active", isActive);
                b.setAttribute("aria-selected", String(isActive));
              });
              cards.forEach((card) => {
                const match = filter === "all" || card.getAttribute("data-category") === filter;
                card.classList.toggle("is-hidden", !match);
              });
            });
          });
        })
        .catch(() => {});
    }
  }

  // CERT-DRIVE-AUTOSYNC: auto-load certificates from Drive folder if key or API URL is set
  const certSection = document.getElementById("certificates-gallery");
  if (certSection) {
    const driveFolder = certSection.getAttribute("data-drive-folder") || "";
    const driveKey = certSection.getAttribute("data-drive-key") || "";
    const apiUrl = certSection.getAttribute("data-api-url") || "";
    const grid = certSection.querySelector(".career-grid");

    const renderCertCards = (files) => {
      if (!grid || !files.length) return;
      grid.innerHTML = files
        .map((f) => {
          const title = (f.name || "Certificate")
            .replace(/\.[A-Za-z0-9]{2,5}$/, "")
            .replace(/[_-]+/g, " ")
            .trim();
          const cat = /python|cisco|software|code|dev|ml|ai/i.test(title) ? "software" : "academic";
          const thumb = f.thumb || `https://drive.google.com/thumbnail?id=${f.id}&sz=w1000`;
          const pdf = f.preview || `https://drive.google.com/file/d/${f.id}/preview`;
          return `
            <figure class="career-item" data-category="${cat}" data-pdf="${pdf}">
              <img src="${thumb}" alt="${title}" loading="lazy">
              <figcaption>
                <strong>${title}</strong>
                <span>${cat === "software" ? "Software / Technical" : "Academic"} • Click to view PDF</span>
              </figcaption>
            </figure>`;
        })
        .join("");
    };

    if (apiUrl) {
      fetch(apiUrl)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((data) => renderCertCards(data.files || data || []))
        .catch(() => {});
    } else if (driveFolder && driveKey) {
      const q = `'${driveFolder}' in parents and trashed=false and mimeType != 'application/vnd.google-apps.folder'`;
      const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name,mimeType)&orderBy=name&key=${encodeURIComponent(driveKey)}`;
      fetch(url)
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((data) => renderCertCards(data.files || []))
        .catch(() => {});
    }
  }

  // Disable right-click on certificate thumbnails
  document.addEventListener("contextmenu", (e) => {
    if (e.target.closest(".cert-showcase, .pdf-modal-box")) {
      e.preventDefault();
    }
  });

  // Certificate PDF overlay modal (About page)
  const pdfCards = document.querySelectorAll(".cert-showcase .career-item[data-pdf]");
  if (pdfCards.length) {
    const modal = document.createElement("div");
    modal.className = "pdf-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="pdf-modal-box" role="dialog" aria-modal="true" aria-label="Certificate PDF viewer">
        <div class="pdf-modal-bar">
          <span>Certificate Preview (View Only)</span>
          <button type="button" class="pdf-modal-close" aria-label="Close">×</button>
        </div>
        <iframe title="Certificate PDF"></iframe>
      </div>
    `;
    document.body.appendChild(modal);

    const frame = modal.querySelector("iframe");
        const closeBtn = modal.querySelector(".pdf-modal-close");

    const closeModal = () => {
      modal.hidden = true;
      frame.src = "";
    };

    document.addEventListener("click", (e) => {
      const card = e.target.closest(".cert-showcase .career-item[data-pdf]");
      if (!card) return;
      const pdfUrl = card.getAttribute("data-pdf");
      frame.src = pdfUrl;
            modal.hidden = false;
    });

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  // FEATURED-GITHUB-AUTOSYNC: show repos tagged 'portfolio' + 'featured' on index.html
  const homeProjectsApi = document.body.getAttribute("data-projects-api") || "";
  const featuredGrid = document.querySelector(".featured-grid, .featured-projects .projects-grid");
  if (homeProjectsApi && featuredGrid) {
    fetch(homeProjectsApi)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const featured = (data.projects || []).filter((p) => p.featured);
        if (!featured.length) return;
        featuredGrid.innerHTML = featured
          .map((p) => {
            const tags = (p.tags || []).map((t) => `<span>${t}</span>`).join("");
            return `
              <div class="featured-card">
                <div class="project-image">
                  <img src="${p.image}" alt="${p.title}" loading="lazy">
                </div>
                <div class="project-content">
                  <h3>${p.title}</h3>
                  <p>${p.description}</p>
                  <div class="tech-stack">${tags}</div>
                  <div class="project-links">
                    <a href="${p.url}" target="_blank" rel="noopener noreferrer">
                      <i class="fab fa-github"></i> View on GitHub
                    </a>
                  </div>
                </div>
              </div>`;
          })
          .join("");
      })
      .catch(() => {});
  }

  // PROJECTS-GITHUB-AUTOSYNC: auto-load repos tagged with 'portfolio' from portfolio-api
  const projectsApi = document.body.getAttribute("data-projects-api") || "";
  if (projectsApi) {
    fetch(projectsApi)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        const projects = data.projects || [];
        if (!projects.length) return;

        const grouped = {};
        projects.forEach((p) => {
          const catMap = { uiux: "design", "graphic-design": "graphics" };
          const cat = catMap[p.category] || p.category || "software";
          if (!grouped[cat]) grouped[cat] = [];
          grouped[cat].push(p);
        });

        Object.keys(grouped).forEach((cat) => {
          const sec = document.getElementById(cat);
          const grid = sec && sec.querySelector(".projects-grid, .design-grid, .graphics-grid");
          if (!grid) return;

          grid.innerHTML = grouped[cat]
            .map((p) => {
              const tags = (p.tags || []).map((t) => `<span>${t}</span>`).join("");
              return `
                <div class="project-card">
                  <div class="project-image">
                    <img src="${p.image}" alt="${p.title}" loading="lazy">
                  </div>
                  <div class="project-content">
                    <h3>${p.title}</h3>
                    <p>${p.description}</p>
                    <div class="tech-stack">${tags}</div>
                    <div class="project-links">
                      <a href="${p.url}" target="_blank" rel="noopener noreferrer">
                        <i class="fab fa-github"></i> View on GitHub
                      </a>
                    </div>
                  </div>
                </div>`;
            })
            .join("");
        });
      })
      .catch(() => {});
  }

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (href === "#") return; // placeholder / handled elsewhere
      const targetElement = document.querySelector(href);
      if (!targetElement) return;
      e.preventDefault();
      targetElement.scrollIntoView({
        behavior: "smooth",
      });
    });
  });
});

/* FRONTEND-EXTRAS:START */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  ready(function () {
    /* ---- header shadow once the page is scrolled ---- */
    var header = document.querySelector("header");
    var backBtn = null;
    function onScroll() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 10);
      if (backBtn) backBtn.classList.toggle("visible", y > 500);
    }

    /* ---- back-to-top button ---- */
    backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "back-to-top";
    backBtn.setAttribute("aria-label", "Back to top");
    backBtn.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
    backBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    document.body.appendChild(backBtn);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---- scroll reveal ---- */
    if (!reduceMotion && "IntersectionObserver" in window) {
      var targets = document.querySelectorAll(
        ".experience-item, .featured-card, .skill-card, .service-card, .project-card, .hl-stat, .hl-tools, " +
          ".t-carousel, .philosophy-section, .profile-section, .contact-option, .about-details, section > h2"
      );
      var revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      targets.forEach(function (el, i) {
        el.classList.add("reveal");
        el.style.setProperty("--reveal-delay", (i % 3) * 90 + "ms");
        revealObserver.observe(el);
      });
    }

    /* ---- stat counters ---- */
    var nums = document.querySelectorAll(".hl-num[data-count]");
    function setNum(el, value) {
      el.textContent = value + (el.getAttribute("data-suffix") || "");
    }
    if (nums.length) {
      if (reduceMotion || !("IntersectionObserver" in window)) {
        nums.forEach(function (el) { setNum(el, el.getAttribute("data-count")); });
      } else {
        var countObserver = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (!entry.isIntersecting) return;
              var el = entry.target, end = parseInt(el.getAttribute("data-count"), 10), start = null;
              countObserver.unobserve(el);
              function step(ts) {
                if (start === null) start = ts;
                var p = Math.min((ts - start) / 1200, 1);
                setNum(el, Math.round(end * (1 - Math.pow(1 - p, 3))));
                if (p < 1) requestAnimationFrame(step);
              }
              setNum(el, 0);
              requestAnimationFrame(step);
            });
          },
          { threshold: 0.6 }
        );
        nums.forEach(function (el) { countObserver.observe(el); });
      }
    }

    /* ---- rotating hero subtitle (typing effect) ---- */
    var roleEl = document.querySelector(".intro h1 span[data-roles]");
    if (roleEl && !reduceMotion) {
      var roles;
      try { roles = JSON.parse(roleEl.getAttribute("data-roles")); } catch (e) { roles = null; }
      if (roles && roles.length > 1) {
        var wrap = function (r) { return "\u2018" + r + "\u2019"; };
        var reserve = function () {
          roleEl.style.minWidth = "";
          roleEl.style.display = "inline-block";
          var max = 0, keep = roleEl.textContent;
          roles.forEach(function (r) {
            roleEl.textContent = wrap(r);
            max = Math.max(max, roleEl.getBoundingClientRect().width);
          });
          roleEl.textContent = keep;
          roleEl.style.minWidth = Math.ceil(max) + 6 + "px";
        };
        var run = function () {
          reserve();
          var resizeTimer;
          window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(reserve, 200);
          });
          roleEl.classList.add("typing");
          var roleIndex = 0, text = roles[0], pos = text.length, deleting = true;
          function tick() {
            var delay;
            roleEl.textContent = wrap(text.slice(0, pos));
            if (!deleting && pos === text.length) { deleting = true; delay = 1800; }
            else if (deleting && pos === 0) {
              deleting = false; roleIndex = (roleIndex + 1) % roles.length; text = roles[roleIndex]; delay = 350;
            } else { pos += deleting ? -1 : 1; delay = deleting ? 35 : 70; }
            setTimeout(tick, delay);
          }
          setTimeout(tick, 2200);
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(run); else run();
      }
    }

    /* ---- projects page: show category dock only after scrolling down ---- */
    var categoryDock = document.querySelector(".project-categories");
    if (categoryDock) {
      var introSection = document.querySelector(".projects-intro");
      var toggleCategoryDock = function () {
        var threshold = introSection
          ? Math.max(120, introSection.offsetHeight - 60)
          : 200;
        var showDock = (window.pageYOffset || document.documentElement.scrollTop) > threshold;
        categoryDock.classList.toggle("is-visible", showDock);
        categoryDock.setAttribute("aria-hidden", String(!showDock));
      };
      toggleCategoryDock();
      window.addEventListener("scroll", toggleCategoryDock, { passive: true });
      window.addEventListener("resize", toggleCategoryDock);
    }

    /* ---- projects page: highlight the tab for the section you are reading ---- */
    var tabLinks = document.querySelectorAll('.project-categories a[href^="#"]');
    if (tabLinks.length && "IntersectionObserver" in window) {
      var byId = {};
      tabLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            tabLinks.forEach(function (a) { a.classList.remove("active"); a.removeAttribute("aria-current"); });
            var link = byId[entry.target.id];
            if (link) { link.classList.add("active"); link.setAttribute("aria-current", "true"); }
          });
        },
        { rootMargin: "-35% 0px -60% 0px" }
      );
      Object.keys(byId).forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec) spy.observe(sec);
      });
    }

    /* ---- testimonials carousel ---- */
    document.querySelectorAll(".t-carousel").forEach(function (car) {
      var track = car.querySelector(".t-track");
      var slides = car.querySelectorAll(".t-slide");
      var prev = car.querySelector(".t-prev"), next = car.querySelector(".t-next");
      var dots = car.parentElement.querySelector(".t-dots");
      if (slides.length < 2) {
        [prev, next, dots].forEach(function (el) { if (el) el.hidden = true; });
        return;
      }
      var go = function (i) {
        i = Math.max(0, Math.min(slides.length - 1, i));
        track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduceMotion ? "auto" : "smooth" });
      };
      var current = function () { return Math.round(track.scrollLeft / track.clientWidth); };
      var dotEls = [];
      if (dots) {
        slides.forEach(function (_, i) {
          var b = document.createElement("button");
          b.type = "button"; b.setAttribute("aria-label", "Show testimonial " + (i + 1));
          b.addEventListener("click", function () { go(i); });
          dots.appendChild(b); dotEls.push(b);
        });
      }
      var sync = function () {
        var c = current();
        dotEls.forEach(function (d, i) { d.classList.toggle("active", i === c); });
        if (prev) prev.disabled = c === 0;
        if (next) next.disabled = c === slides.length - 1;
      };
      if (prev) prev.addEventListener("click", function () { go(current() - 1); });
      if (next) next.addEventListener("click", function () { go(current() + 1); });
      track.addEventListener("scroll", function () { window.requestAnimationFrame(sync); }, { passive: true });
      sync();
    });
  });
})();
/* FRONTEND-EXTRAS:END */

/* CERTS:START */
(function () {
  "use strict";
  var modal = document.getElementById("cert-modal");
  if (!modal) return;
  var openers = document.querySelectorAll(".cert-open");
  var grid = modal.querySelector(".cert-grid");
  var gridWrap = modal.querySelector(".cert-gallery");
  var viewer = modal.querySelector(".cert-viewer");
  var stage = modal.querySelector(".cert-stage");
  var caption = modal.querySelector(".cert-caption");
  var prev = modal.querySelector(".cert-prev");
  var next = modal.querySelector(".cert-next");
  var back = modal.querySelector(".cert-back");
  var closeBtn = modal.querySelector(".cert-close");
  var status = modal.querySelector(".cert-status");
  var embed = modal.querySelector(".cert-embed");
  var folder = modal.getAttribute("data-drive-folder") || "", key = modal.getAttribute("data-drive-key") || "";
  var lastFocus = null, index = -1, driveLoaded = false;

  function viewable() {
    return [].slice.call(modal.querySelectorAll(".cert-thumb")).filter(function (t) { return t.getAttribute("data-type") !== "external"; });
  }

  /* ---------- Google Drive folder ---------- */
  function cleanTitle(name) {  // "01- My Certificate_final.pdf" -> "My Certificate final"
    return name.replace(/\.[A-Za-z0-9]{2,5}$/, "").replace(/^\s*\d{1,3}\s*[-._)]\s*/, "").replace(/_/g, " ").replace(/\s+/g, " ").trim();
  }
  function addDriveItem(file) {
    var li = document.createElement("li");
    var btn = document.createElement("button");
    var isPdf = file.mimeType === "application/pdf", isImg = /^image\//.test(file.mimeType || "");
    btn.type = "button"; btn.className = "cert-thumb";
    btn.setAttribute("data-type", isPdf || isImg ? (isImg ? "image" : "frame") : "external");
    btn.setAttribute("data-title", cleanTitle(file.name));
    btn.setAttribute("data-meta", file.description || "");
    btn.setAttribute("data-src", isImg ? "https://drive.google.com/thumbnail?id=" + file.id + "&sz=w1600"
      : isPdf ? "https://drive.google.com/file/d/" + file.id + "/preview" : (file.webViewLink || "https://drive.google.com/file/d/" + file.id + "/view"));
    btn.setAttribute("data-fallback", "https://drive.google.com/file/d/" + file.id + "/preview");
    var media = document.createElement("span"); media.className = "cert-thumb-media";
    var img = new Image(); img.alt = ""; img.loading = "lazy";
    img.src = file.thumbnailLink || "https://drive.google.com/thumbnail?id=" + file.id + "&sz=w600";
    img.onerror = function () { media.innerHTML = '<i class="fas fa-file" aria-hidden="true"></i>'; };
    media.appendChild(img);
    var text = document.createElement("span"); text.className = "cert-thumb-text";
    var strong = document.createElement("strong"); strong.textContent = cleanTitle(file.name);
    text.appendChild(strong);
    if (file.description) { var sm = document.createElement("small"); sm.textContent = file.description; text.appendChild(sm); }
    btn.appendChild(media); btn.appendChild(text); li.appendChild(btn); grid.appendChild(li);
  }
  function loadDrive() {
    if (driveLoaded || !folder) return;
    driveLoaded = true;
    if (!key) {  // simple mode: Google's own folder view
      var f = document.createElement("iframe");
      f.src = "https://drive.google.com/embeddedfolderview?id=" + encodeURIComponent(folder) + "#grid";
      f.title = "Certificates in Google Drive"; f.loading = "lazy";
      embed.appendChild(f); embed.hidden = false;
      return;
    }
    status.hidden = false; status.textContent = "Loading certificates from Google Drive\u2026";
    var q = "'" + folder + "' in parents and trashed=false and mimeType != 'application/vnd.google-apps.folder'";
    var url = "https://www.googleapis.com/drive/v3/files?q=" + encodeURIComponent(q) +
      "&fields=" + encodeURIComponent("files(id,name,mimeType,thumbnailLink,webViewLink,description)") +
      "&orderBy=name&pageSize=100&supportsAllDrives=true&includeItemsFromAllDrives=true&key=" + encodeURIComponent(key);
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (data) {
      var files = (data && data.files) || [];
      files.forEach(addDriveItem);
      if (files.length) status.hidden = true;
      else status.textContent = "No certificates in the Google Drive folder yet.";
    }).catch(function () {
      status.hidden = false; status.textContent = "";
      status.appendChild(document.createTextNode("Couldn\u2019t load the certificates from Google Drive right now. "));
      var a = document.createElement("a");
      a.href = "https://drive.google.com/drive/folders/" + folder; a.target = "_blank"; a.rel = "noopener noreferrer";
      a.textContent = "Open the folder in Drive";
      status.appendChild(a);
    });
  }

  /* ---------- dialog ---------- */
  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("cert-lock");
    showGrid();
    closeBtn.focus();
    loadDrive();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.classList.remove("cert-lock");
    stage.innerHTML = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function showGrid() {
    stage.innerHTML = "";
    viewer.hidden = true;
    gridWrap.hidden = false;
    var v = viewable();
    if (index > -1 && v[index]) v[index].focus();
  }
  function show(i) {
    var v = viewable();
    if (!v.length) return;
    index = (i + v.length) % v.length;
    var t = v[index], type = t.getAttribute("data-type"), src = t.getAttribute("data-src");
    stage.innerHTML = "";
    if (type === "image") {
      var img = new Image();
      img.alt = t.getAttribute("data-title") || "";
      var fb = t.getAttribute("data-fallback");
      img.onerror = function () {
        if (!fb) return;
        stage.innerHTML = "";
        var f2 = document.createElement("iframe"); f2.src = fb; f2.title = img.alt || "Document"; stage.appendChild(f2);
      };
      img.src = src; stage.appendChild(img);
    } else {
      var f = document.createElement("iframe");
      f.src = src; f.title = t.getAttribute("data-title") || "Document";
      stage.appendChild(f);
    }
    var meta = t.getAttribute("data-meta");
    caption.innerHTML = "";
    var strong = document.createElement("strong");
    strong.textContent = t.getAttribute("data-title") || "";
    caption.appendChild(strong);
    if (meta) { var s = document.createElement("span"); s.textContent = meta; caption.appendChild(s); }
    var single = v.length < 2;
    prev.hidden = single; next.hidden = single;
    gridWrap.hidden = true; viewer.hidden = false;
    back.focus();
  }

  openers.forEach(function (b) { b.addEventListener("click", openModal); });
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  back.addEventListener("click", showGrid);
  prev.addEventListener("click", function () { show(index - 1); });
  next.addEventListener("click", function () { show(index + 1); });
  grid.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest(".cert-thumb") : null;
    if (!t) return;
    if (t.getAttribute("data-type") === "external") { window.open(t.getAttribute("data-src"), "_blank", "noopener"); return; }
    show(viewable().indexOf(t));
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") { e.stopPropagation(); if (!viewer.hidden) showGrid(); else closeModal(); return; }
    if (!viewer.hidden && viewable().length > 1) {
      if (e.key === "ArrowLeft") { show(index - 1); return; }
      if (e.key === "ArrowRight") { show(index + 1); return; }
    }
    if (e.key === "Tab") { // keep focus inside the dialog
      var f = [].slice.call(modal.querySelectorAll("button, a[href], iframe")).filter(function (el) { return !el.hidden && el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }, true);
})();
/* CERTS:END */

// Career gallery category filter (About page)
  const filterButtons = document.querySelectorAll(".gallery-filters .filter-btn");
  const careerItems = document.querySelectorAll(".career-grid .career-item");

  if (filterButtons.length && careerItems.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => {
          const isActive = b === btn;
          b.classList.toggle("active", isActive);
          b.setAttribute("aria-selected", String(isActive));
        });

        careerItems.forEach((item) => {
          const match = filter === "all" || item.getAttribute("data-category") === filter;
          item.classList.toggle("is-hidden", !match);
        });
      });
    });
  }






/* VISIBLE-FIXES:START */
(function () {
  "use strict";
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = form.querySelector(".form-status");
  var select = form.querySelector("#service");
  var endpoint = form.getAttribute("data-endpoint") || "";
  var mail = form.getAttribute("data-email") || "";
  var button = form.querySelector(".submit-btn");

  // The Services buttons open this page as contact.html?service=Web%20Development
  var wanted = new URLSearchParams(window.location.search).get("service");
  if (select && wanted) {
    [].slice.call(select.options).forEach(function (o) {
      if (o.value.toLowerCase() === wanted.toLowerCase()) select.value = o.value;
    });
  }

  function say(text, type, linkHref, linkText) {
    if (!status) return;
    status.className = "form-status " + (type || "");
    status.textContent = text;
    if (linkHref) {
      status.appendChild(document.createTextNode(" "));
      var a = document.createElement("a");
      a.href = linkHref; a.textContent = linkText;
      status.appendChild(a);
    }
  }
  function invalid(field, text) {
    field.setAttribute("aria-invalid", "true");
    field.focus();
    say(text, "error");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    e.stopImmediatePropagation();   // replaces the old alert-based handler in script.js

    var f = form.elements;
    [].slice.call(form.querySelectorAll("[aria-invalid]")).forEach(function (el) { el.removeAttribute("aria-invalid"); });
    var data = {
      name: (f.name.value || "").trim(), email: (f.email.value || "").trim(),
      service: select ? select.value : "", message: (f.message.value || "").trim()
    };
    if (f._gotcha && f._gotcha.value) { say("Thank you!", "success"); form.reset(); return; }   // spam trap
    if (!data.name) return invalid(f.name, "Please tell me your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return invalid(f.email, "Please enter a valid email address so I can reply.");
    if (!data.message) return invalid(f.message, "Please write a short message.");

    var subject = "Portfolio enquiry" + (data.service ? ": " + data.service : "");
    var body = "Name: " + data.name + "\nEmail: " + data.email + (data.service ? "\nRegarding: " + data.service : "") + "\n\n" + data.message;
    var mailto = "mailto:" + mail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

    if (endpoint) {
      if (button) button.disabled = true;
      say("Sending\u2026", "info");
      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name: data.name, email: data.email, service: data.service, message: data.message })
      }).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        say("Thank you, " + data.name + "! Your message has been sent and I will reply to " + data.email + ".", "success");
        form.reset();
      }).catch(function () {
        say("Sorry, the message could not be sent right now.", "error", mailto, "Send it by email instead");
      }).then(function () { if (button) button.disabled = false; });
    } else {
      // no form service yet: open the visitor's email app with the message ready to send
      var a = document.createElement("a");
      a.href = mailto; a.style.display = "none"; document.body.appendChild(a); a.click(); document.body.removeChild(a);
      say("Your email app should open with your message ready to send. If nothing opens, write to me at " + mail + ".", "success");
    }
  }, true);

  form.addEventListener("input", function (e) {
    if (e.target && e.target.removeAttribute) e.target.removeAttribute("aria-invalid");
  });
})();
/* VISIBLE-FIXES:END */

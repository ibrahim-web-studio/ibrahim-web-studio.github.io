/* IBRAHIM WEB STUDIO — Homepage interactions (Phase 02)
   Vanilla JavaScript, no dependencies. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");
  var TELEGRAM_USER = "Hunter_1B4H14";
  /* Phase 11: dynamic strings follow the selected language. */
  function T(key, vars) {
    return (window.IWS_I18N && window.IWS_I18N.t(key, vars)) || key;
  }
  function btnBusy(btn, busy) {
    if (!btn) return;
    btn.classList.toggle("is-loading", !!busy);
    btn.setAttribute("aria-busy", busy ? "true" : "false");
  }
  function btnSuccess(btn) {
    if (!btn) return;
    btn.classList.remove("is-loading");
    btn.classList.add("is-success");
    window.setTimeout(function () { btn.classList.remove("is-success"); }, 2200);
  }

  /* ---------- Sticky header shadow ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  var menuIconUse = document.getElementById("menuIconUse");

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? T("closeMenu") : T("openMenu"));
    if (menuIconUse) menuIconUse.setAttribute("href", open ? "#i-close" : "#i-menu");
  }
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      setMenu(!mobileMenu.classList.contains("open"));
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileMenu.classList.contains("open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) setMenu(false);
    });
  }

  /* ---------- Service cards: Learn More expand ---------- */
  document.querySelectorAll(".card .learn-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".card");
      var expanded = card.classList.toggle("expanded");
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      btn.firstChild.textContent = expanded ? T("showLess") : T("learnMore");
    });
  });

  /* ---------- Portfolio filters ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var workCards = document.querySelectorAll(".work-card");
  filterBtns.forEach(function (btn) {
    btn.setAttribute("aria-pressed",
      btn.classList.contains("active") ? "true" : "false");
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-pressed", "true");
      var filter = btn.getAttribute("data-filter");
      workCards.forEach(function (card) {
        var show = filter === "all" || card.getAttribute("data-cat") === filter;
        card.classList.toggle("hide", !show);
      });
    });
  });

  /* ---------- FAQ accordion (one open at a time) ---------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var q = item.querySelector(".faq-q");
    q.addEventListener("click", function () {
      var wasOpen = item.classList.contains("open");
      faqItems.forEach(function (i) {
        i.classList.remove("open");
        i.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Quote form -> Telegram ---------- */
  var form = document.getElementById("quoteForm");
  var nameInput = document.getElementById("fName");
  var serviceSelect = document.getElementById("fService");
  var detailsInput = document.getElementById("fDetails");
  var status = document.getElementById("formStatus");
  var copyBtn = document.getElementById("copyBtn");

  function setStatus(message, ok) {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status show " + (ok ? "ok" : "err");
  }

  /* Phase 07: strip control characters and cap length, same as the
     Phase 04 inquiry form, so the Telegram URL stays bounded. */
  function cleanQuote(value, max) {
    return String(value == null ? "" : value)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/\r\n?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, max);
  }

  function buildMessage() {
    var name = cleanQuote(nameInput.value, 80);
    var service = cleanQuote(serviceSelect.value, 60);
    var details = cleanQuote(detailsInput.value, 1500);
    if (!name || !service || !details) return null;
    return (
      "Hello Ibrahim Web Studio,\n\n" +
      "Name: " + name + "\n" +
      "Service: " + service + "\n" +
      "Project details: " + details + "\n\n" +
      "Please send me a quote. Thank you."
    );
  }

  function validate() {
    if (!nameInput.value.trim()) {
      setStatus(T("qName"), false);
      nameInput.focus();
      return false;
    }
    if (!serviceSelect.value) {
      setStatus(T("qService"), false);
      serviceSelect.focus();
      return false;
    }
    if (!detailsInput.value.trim()) {
      setStatus(T("qDetails"), false);
      detailsInput.focus();
      return false;
    }
    return true;
  }

  var quoteBusy = false;
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (quoteBusy) return;               /* duplicate-submit guard */
      if (!validate()) return;
      quoteBusy = true;
      window.setTimeout(function () { quoteBusy = false; }, 1500);
      var submitBtn = form.querySelector('[type="submit"]');
      btnBusy(submitBtn, true);
      var url = "https://t.me/" + TELEGRAM_USER + "?text=" + encodeURIComponent(buildMessage());
      window.open(url, "_blank", "noopener,noreferrer");
      btnSuccess(submitBtn);
      setStatus(T("qOpened"), true);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      if (!validate()) return;
      var message = buildMessage();
      function done() { btnSuccess(copyBtn); setStatus(T("qCopied"), true); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message).then(done, function () { fallbackCopy(message, done); });
      } else {
        fallbackCopy(message, done);
      }
    });
  }
  function fallbackCopy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); done(); }
    catch (err) { setStatus(T("copyFail"), false); }
    document.body.removeChild(ta);
  }

  /* ---------- Preselect service from CTA links ---------- */
  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      var service = link.getAttribute("data-service");
      if (service && serviceSelect) selectServiceOption(serviceSelect, service);
    });
  });


  /* ---------- Preselect service from URL (?service=...) ----------
     Works on the homepage quote form (#fService) and the Phase 04
     inquiry form (#cService). Service names differ slightly between
     pages, so known aliases are mapped to the closest option. */
  var SERVICE_ALIASES = {
    "Business Website Development": "Business Website",
    "Corporate Website Development": "Corporate Website",
    "Hospital & Healthcare Website Development": "Hospital Website",
    "Hospital & Healthcare Website": "Hospital Website",
    "Healthcare Website": "Hospital Website",
    "Hospital Website Development": "Hospital Website",
    "Healthcare Website Development": "Hospital Website",
    "E-Commerce Website Development": "E-commerce Website",
    "E-Commerce Website": "E-commerce Website",
    "E-Commerce Development": "E-commerce Website",
    "Personal Portfolio Development": "Portfolio Website",
    "Personal Portfolio": "Portfolio Website",
    "Landing Page Design": "Landing Page",
    "Website Design": "Other",
    "Web Development": "Other"
  };
  function selectServiceOption(select, wanted) {
    if (!select || !wanted) return false;
    var candidates = [wanted, SERVICE_ALIASES[wanted]];
    for (var c = 0; c < candidates.length; c++) {
      if (!candidates[c]) continue;
      for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].text === candidates[c] ||
            select.options[i].value === candidates[c]) {
          select.selectedIndex = i;
          return true;
        }
      }
    }
    return false;
  }
  var wantedService = new URLSearchParams(window.location.search).get("service");
  if (wantedService) {
    selectServiceOption(serviceSelect, wantedService);
    selectServiceOption(document.getElementById("cService"), wantedService);
  }

  /* ---------- Phase 03: project detail modal (preview) ---------- */
  var modal = document.getElementById("projectModal");
  if (modal) {
    var lastFocus = null;
    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      modal.querySelectorAll(".modal-panel").forEach(function (p) { p.hidden = true; });
      if (lastFocus) lastFocus.focus();
    }
    document.querySelectorAll("[data-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = document.getElementById("modal-" + btn.getAttribute("data-modal"));
        if (!panel) return;
        modal.querySelectorAll(".modal-panel").forEach(function (p) { p.hidden = true; });
        panel.hidden = false;
        modal.hidden = false;
        document.body.classList.add("modal-open");
        lastFocus = btn;
        var closeBtn = modal.querySelector(".modal-close");
        if (closeBtn) closeBtn.focus();
      });
    });
    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }


  /* ============================================================
     Phase 04: Contact & Client Inquiry System
     ------------------------------------------------------------
     This site is hosted on GitHub Pages (static hosting), so
     there is NO backend and this form cannot send email or
     store submissions by itself. Instead it validates the
     inquiry in the browser and opens Telegram with the message
     prefilled; the visitor presses Send themselves. Nothing is
     sent to, or stored on, any server by this website, and no
     form data is kept in localStorage/sessionStorage.

     BACKEND-READY INTERFACE:
     To connect a real form service later (Formspree, Web3Forms,
     a serverless function, etc.), set INQUIRY_CONFIG.mode to
     "endpoint" and INQUIRY_CONFIG.endpoint to that service's
     public form URL, then implement submitToEndpoint() below.
     Only ever use a PUBLIC form endpoint here — never put API
     keys, private credentials or secrets in frontend code,
     because anyone can read them. Client-side validation is a
     user-experience aid only, NOT a security boundary: the
     receiving service must validate and sanitize again.
     ============================================================ */
  var INQUIRY_CONFIG = {
    mode: "telegram",              // "telegram" (current) | "endpoint" (future)
    telegramUser: TELEGRAM_USER,   // verified contact: @Hunter_1B4H14
    endpoint: ""                   // future public form-service URL (no secrets)
  };

  var inquiryForm = document.getElementById("inquiryForm");
  if (inquiryForm) {
    var inqStatus = document.getElementById("inquiryStatus");
    var inqSubmit = document.getElementById("inquirySubmit");
    var inqCopy = document.getElementById("copyInquiryBtn");
    var inqBusy = false;

    var inqFields = {
      name:    { el: document.getElementById("cName"),    max: 80,   required: true,
                 labelKey: "lblName" },
      email:   { el: document.getElementById("cEmail"),   max: 120,  required: true,
                 labelKey: "lblEmail", email: true },
      org:     { el: document.getElementById("cOrg"),     max: 120,  required: false,
                 labelKey: "lblOrg" },
      service: { el: document.getElementById("cService"), max: 60,   required: true,
                 labelKey: "lblService" },
      budget:  { el: document.getElementById("cBudget"),  max: 60,   required: false,
                 labelKey: "lblBudget" },
      timeline:{ el: document.getElementById("cTimeline"),max: 60,   required: false,
                 labelKey: "lblTimeline" },
      desc:    { el: document.getElementById("cDesc"),    max: 1500, required: true,
                 labelKey: "lblDesc", min: 10 }
    };

    /* Strip control characters and collapse excessive blank lines.
       The message is plain text for Telegram; it is URL-encoded
       with encodeURIComponent when the link is built. */
    function sanitize(value, max) {
      var clean = String(value == null ? "" : value)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
        .replace(/\r\n?/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      return clean.slice(0, max);
    }

    function setInquiryStatus(message, ok) {
      if (!inqStatus) return;
      inqStatus.textContent = message;
      inqStatus.className = "form-status show " + (ok ? "ok" : "err");
    }

    function setFieldError(field, message) {
      var err = document.getElementById("err-" + field.el.id);
      if (message) {
        field.el.setAttribute("aria-invalid", "true");
        if (err) { err.textContent = message; err.hidden = false; }
      } else {
        field.el.removeAttribute("aria-invalid");
        if (err) { err.textContent = ""; err.hidden = true; }
      }
    }

    function validateField(key) {
      var field = inqFields[key];
      var value = sanitize(field.el.value, field.max);
      if (field.required && !value) {
        var isSelect = field.el.tagName === "SELECT";
        setFieldError(field, T(isSelect ? "selectField" : "enterField",
          { label: T(field.labelKey) }));
        return null;
      }
      if (value && field.min && value.length < field.min) {
        setFieldError(field, T("writeMore", { n: field.min }));
        return null;
      }
      if (value && field.email &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
        setFieldError(field, T("validEmail"));
        return null;
      }
      setFieldError(field, "");
      return value;
    }

    function validateInquiry() {
      var data = {}, firstBad = null;
      Object.keys(inqFields).forEach(function (key) {
        var value = validateField(key);
        if (value === null && !firstBad) firstBad = inqFields[key].el;
        data[key] = value || "";
      });
      var method = inquiryForm.querySelector('input[name="cMethod"]:checked');
      data.method = method ? sanitize(method.value, 20) : "Telegram";
      if (firstBad) {
        setInquiryStatus(T("fixFields"), false);
        firstBad.focus();
        return null;
      }
      return data;
    }

    function buildInquiryMessage(d) {
      var lines = [
        "Hello Ibrahim Web Studio,",
        "",
        "New Project Inquiry",
        "Name: " + d.name,
        "Email: " + d.email
      ];
      if (d.org) lines.push("Business / Organization: " + d.org);
      lines.push("Service Required: " + d.service);
      if (d.budget) lines.push("Budget: " + d.budget);
      if (d.timeline) lines.push("Timeline: " + d.timeline);
      lines.push("Preferred Contact: " + d.method);
      lines.push("", "Project Description:", d.desc, "",
        "Please send me a quote. Thank you.");
      return lines.join("\n");
    }

    /* Future backend hook — intentionally not active. When a form
       service is approved, POST the validated data to the public
       endpoint here and only claim delivery after a confirmed
       success response from that service. */
    function submitToEndpoint(/* data */) {
      return Promise.reject(new Error("No form endpoint configured."));
    }

    function guardBusy() {
      if (inqBusy) return false;
      inqBusy = true;
      if (inqSubmit) inqSubmit.disabled = true;
      window.setTimeout(function () {
        inqBusy = false;
        if (inqSubmit) inqSubmit.disabled = false;
      }, 1500);
      return true;
    }

    Object.keys(inqFields).forEach(function (key) {
      var el = inqFields[key].el;
      el.addEventListener("input", function () { setFieldError(inqFields[key], ""); });
      el.addEventListener("change", function () { setFieldError(inqFields[key], ""); });
    });

    inquiryForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!guardBusy()) return;
      var data = validateInquiry();
      if (!data) { inqBusy = false; if (inqSubmit) inqSubmit.disabled = false; return; }
      if (INQUIRY_CONFIG.mode === "endpoint" && INQUIRY_CONFIG.endpoint) {
        submitToEndpoint(data).then(function () {
          setInquiryStatus(T("inqReceived"), true);
        }, function () {
          setInquiryStatus(T("inqFailed"), false);
        });
        return;
      }
      var url = "https://t.me/" + INQUIRY_CONFIG.telegramUser +
        "?text=" + encodeURIComponent(buildInquiryMessage(data));
      btnBusy(inqSubmit, true);
      window.open(url, "_blank", "noopener,noreferrer");
      btnSuccess(inqSubmit);
      setInquiryStatus(T("inqReady"), true);
    });

    if (inqCopy) {
      inqCopy.addEventListener("click", function () {
        var data = validateInquiry();
        if (!data) return;
        var message = buildInquiryMessage(data);
        function done() {
          btnSuccess(inqCopy);
          setInquiryStatus(T("inqCopied"), true);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(message).then(done, function () {
            fallbackCopy(message, done);
          });
        } else {
          fallbackCopy(message, done);
        }
      });
    }
  }

  /* Phase 11: keep dynamic labels in the selected language. */
  document.addEventListener("iws:langchange", function () {
    if (menuBtn && mobileMenu) {
      menuBtn.setAttribute("aria-label",
        mobileMenu.classList.contains("open") ? T("closeMenu") : T("openMenu"));
    }
    document.querySelectorAll(".card .learn-btn").forEach(function (btn) {
      var card = btn.closest(".card");
      var expanded = card && card.classList.contains("expanded");
      if (btn.firstChild) {
        btn.firstChild.textContent = expanded ? T("showLess") : T("learnMore");
      }
    });
  });

  /* ---------- Cross-page anchor landing ----------
     Arriving from another page (e.g. index.html#about) must land on the
     section immediately. With CSS smooth scrolling the browser otherwise
     animates through the whole page for ~2s and the section looks missing.
     Same-page anchor clicks keep the smooth animation. Hash routes used by
     the combined offline preview (#/services) are left to its router. */
  if (window.location.hash.length > 1 &&
      window.location.hash.indexOf("#/") !== 0) {
    var hashTarget = null;
    try {
      hashTarget = document.getElementById(
        decodeURIComponent(window.location.hash.slice(1)));
    } catch (e) { /* malformed hash: ignore */ }
    if (hashTarget) {
      var jumpToHash = function () {
        var offset = (header ? header.offsetHeight : 72) + 16;
        var y = hashTarget.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, y), behavior: "instant" });
      };
      jumpToHash();
      window.addEventListener("load", jumpToHash);
      window.setTimeout(jumpToHash, 350);
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    /* Phase 08: gentle stagger for grouped reveal items (max ~0.24s).
       Transform/opacity only; reduced-motion branch above skips this. */
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) return;
      var siblings = Array.prototype.filter.call(parent.children, function (c) {
        return c.classList && c.classList.contains("reveal");
      });
      var idx = siblings.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx, 4) * 60 + "ms";
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
          /* Clear stagger delay so later hover transitions stay snappy */
          window.setTimeout(function () {
            entry.target.style.transitionDelay = "";
          }, 900);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { observer.observe(el); });
  }
})();

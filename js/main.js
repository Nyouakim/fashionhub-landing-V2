/* ==========================================================================
   FashionHub · Main script
   - Language switch (EN / AR with RTL), remembered in localStorage
   - WhatsApp links with pre-filled messages per button
   - Mobile menu, sticky header, active nav link, scroll reveal
   ========================================================================== */
(function () {
  "use strict";

  var config = window.FASHIONHUB_CONFIG || {};
  var i18n = window.FASHIONHUB_I18N || {};
  var STORAGE_KEY = "fashionhub-lang";
  var currentLang = "en";

  var root = document.documentElement;
  var header = document.getElementById("header");
  var nav = document.getElementById("nav");
  var menuToggle = document.getElementById("menuToggle");
  var langToggle = document.getElementById("langToggle");

  /* ---------- Helpers ---------- */
  function t(key) {
    var dict = i18n[currentLang] || {};
    if (dict[key] !== undefined) return dict[key];
    return (i18n.en && i18n.en[key]) || "";
  }

  function whatsappUrl(topic) {
    var number = String(config.whatsappNumber || "").replace(/\D/g, "");
    var message = t("wa." + topic) || t("wa.general");

    // If the customer signed in with Google, add their name & email to the message.
    var user = window.FashionHubAuth && window.FashionHubAuth.getUser();
    if (user) {
      message += "\n\n" + t("wa.name") + " " + (user.name || "") +
                 (user.email ? "\n" + t("wa.email") + " " + user.email : "");
    }
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
  }

  function getSavedLang() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function saveLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage may be blocked */ }
  }

  /* ---------- Language ---------- */
  function applyLanguage(lang) {
    if (!i18n[lang]) lang = "en";
    currentLang = lang;

    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = t("meta.title");

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (value) el.textContent = value;
    });
    // Only used for trusted strings from translations.js that contain markup.
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n-html"));
      if (value) el.innerHTML = value;
    });

    if (langToggle) {
      langToggle.textContent = t("lang.switch");
      langToggle.setAttribute("lang", t("lang.code"));
      langToggle.setAttribute("aria-label", t("lang.switchLabel"));
    }
    var floatBtn = document.querySelector(".wa-float");
    if (floatBtn) floatBtn.setAttribute("aria-label", t("wa.float"));

    updateMenuLabel();
    updateWhatsAppLinks();
    document.dispatchEvent(new CustomEvent("fashionhub:langchange", { detail: { lang: lang } }));
  }

  function updateWhatsAppLinks() {
    document.querySelectorAll("[data-wa]").forEach(function (el) {
      el.setAttribute("href", whatsappUrl(el.getAttribute("data-wa")));
    });
  }

  /* ---------- Config: phone + socials ---------- */
  function applyConfig() {
    var phone = document.getElementById("footerPhone");
    if (phone && config.whatsappDisplay) phone.textContent = config.whatsappDisplay;

    var social = config.social || {};
    document.querySelectorAll("[data-social]").forEach(function (el) {
      var url = social[el.getAttribute("data-social")];
      if (url) el.setAttribute("href", url);
      else el.remove();
    });

    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------- Mobile menu ---------- */
  function updateMenuLabel() {
    if (!menuToggle) return;
    var open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-label", t(open ? "menu.close" : "menu.open"));
  }
  function setMenu(open) {
    if (!nav || !menuToggle) return;
    nav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    updateMenuLabel();
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
  }
  if (nav) {
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  document.addEventListener("click", function (e) {
    if (nav && nav.classList.contains("is-open") && !e.target.closest("#nav, #menuToggle")) setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 900) setMenu(false);
  });

  /* ---------- Language toggle ---------- */
  if (langToggle) {
    langToggle.addEventListener("click", function () {
      var next = currentLang === "ar" ? "en" : "ar";
      saveLang(next);
      applyLanguage(next);
    });
  }

  /* ---------- Sticky header shadow ---------- */
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Active nav link + reveal on scroll ---------- */
  if ("IntersectionObserver" in window) {
    var links = document.querySelectorAll(".nav__link");
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { sectionObserver.observe(s); });

    var revealTargets = document.querySelectorAll(".step, .feature, .category, .info-card, .review, .faq__item, .section__head");
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealTargets.forEach(function (el) {
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  /* ---------- Small public API (used by auth.js) ---------- */
  window.FashionHub = {
    t: t,
    getLang: function () { return currentLang; },
    updateWhatsAppLinks: updateWhatsAppLinks
  };

  /* ---------- Init ---------- */
  applyConfig();
  applyLanguage(getSavedLang() || config.defaultLanguage || "en");
  onScroll();
})();

/* ==========================================================================
   FashionHub · Google login (Sign in with Google / Google Identity Services)

   How it works:
   - Loads Google's official sign-in library and shows the "Sign in with Google"
     button in the header (only when googleClientId is set in js/config.js).
   - After sign-in, Google returns an ID token. We read the customer's name,
     email and photo from it, keep ONLY that profile in this browser
     (localStorage), and throw the token away.
   - When signed in, the WhatsApp messages include the customer's name & email.

   ⚠️ This is a convenience login for a static site. There is no server, so the
   token is not verified and nothing is protected by it. If you later store
   orders or private data, verify the ID token on a backend first.
   ========================================================================== */
(function () {
  "use strict";

  var config = window.FASHIONHUB_CONFIG || {};
  var CLIENT_ID = String(config.googleClientId || "").trim();
  var STORAGE_KEY = "fashionhub-user";
  var GSI_SRC = "https://accounts.google.com/gsi/client";

  var user = CLIENT_ID ? loadUser() : null;
  var gsiReady = false;

  /* ---------- Storage ---------- */
  function loadUser() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      return data && data.email ? data : null;
    } catch (e) { return null; }
  }
  function saveUser(u) {
    try {
      if (u) localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
      else localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* storage may be blocked; login then lasts for this page only */ }
  }

  /* ---------- Decode Google's ID token (JWT) payload ---------- */
  function decodeJwt(token) {
    var part = String(token || "").split(".")[1];
    if (!part) return null;
    var base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    while (base64.length % 4) base64 += "=";
    var binary = atob(base64);
    // Decode as UTF-8 so Arabic names display correctly.
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  function handleCredential(response) {
    var payload;
    try { payload = decodeJwt(response && response.credential); } catch (e) { payload = null; }

    var validIssuer = payload && (payload.iss === "accounts.google.com" || payload.iss === "https://accounts.google.com");
    if (!payload || !validIssuer || payload.aud !== CLIENT_ID || !payload.email) {
      console.warn("[FashionHub] Google sign-in response was rejected.");
      return;
    }

    user = {
      sub: payload.sub,
      name: payload.name || payload.given_name || payload.email,
      givenName: payload.given_name || payload.name || "",
      email: payload.email,
      picture: /^https:\/\//.test(payload.picture || "") ? payload.picture : ""
    };
    saveUser(user);
    render();
  }

  function signOut() {
    user = null;
    saveUser(null);
    if (gsiReady) window.google.accounts.id.disableAutoSelect();
    closeMenu();
    render();
  }

  /* ---------- Expose for main.js (WhatsApp messages) ---------- */
  window.FashionHubAuth = {
    getUser: function () { return user; },
    signOut: signOut
  };

  if (!CLIENT_ID) {
    console.info("[FashionHub] Google login is off. Add googleClientId in js/config.js to enable it.");
    return;
  }

  /* ---------- DOM ---------- */
  var el = {};
  function t(key, fallback) {
    return (window.FashionHub && window.FashionHub.t(key)) || fallback || "";
  }
  function currentLang() {
    return (window.FashionHub && window.FashionHub.getLang()) || document.documentElement.lang || "en";
  }

  function render() {
    if (!el.auth) return;
    el.auth.hidden = false;

    if (user) {
      el.button.hidden = true;
      el.user.hidden = false;
      el.name.textContent = user.givenName || user.name;
      el.email.textContent = user.email;
      el.chip.title = user.name + " (" + user.email + ")";
      el.chip.setAttribute("aria-label", t("auth.account", "Account menu") + ": " + user.name);
      if (user.picture) {
        el.avatar.src = user.picture;
        el.avatar.hidden = false;
      } else {
        el.avatar.removeAttribute("src");
        el.avatar.hidden = true;
      }
      el.chip.classList.toggle("auth__chip--noavatar", !user.picture);
    } else {
      el.user.hidden = true;
      el.button.hidden = false;
      renderGoogleButton();
    }

    if (window.FashionHub) window.FashionHub.updateWhatsAppLinks();
  }

  function renderGoogleButton() {
    if (!gsiReady || user) return;
    var compact = window.matchMedia("(max-width: 560px)").matches;
    el.button.innerHTML = "";
    window.google.accounts.id.renderButton(el.button, {
      type: compact ? "icon" : "standard",
      theme: "outline",
      size: "medium",
      shape: "pill",
      text: "signin",
      logo_alignment: "left",
      locale: currentLang()
    });
  }

  /* ---------- Account menu ---------- */
  function openMenu() {
    el.menu.hidden = false;
    el.chip.setAttribute("aria-expanded", "true");
  }
  function closeMenu() {
    if (!el.menu) return;
    el.menu.hidden = true;
    el.chip.setAttribute("aria-expanded", "false");
  }

  /* ---------- Load Google's library ---------- */
  function initGoogle() {
    if (!window.google || !window.google.accounts || !window.google.accounts.id) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: handleCredential,
      auto_select: false,
      cancel_on_tap_outside: true,
      use_fedcm_for_prompt: true
    });
    gsiReady = true;
    render();
    if (config.googleOneTap && !user) window.google.accounts.id.prompt();
  }

  function loadGoogleLibrary() {
    var script = document.createElement("script");
    script.src = GSI_SRC;
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    script.onerror = function () {
      console.warn("[FashionHub] Could not load Google sign-in (offline or blocked).");
      if (!user) el.auth.hidden = true;
    };
    document.head.appendChild(script);
  }

  /* ---------- Init (after main.js has run) ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    el.auth = document.getElementById("auth");
    el.button = document.getElementById("googleButton");
    el.user = document.getElementById("authUser");
    el.chip = document.getElementById("authChip");
    el.avatar = document.getElementById("authAvatar");
    el.name = document.getElementById("authName");
    el.email = document.getElementById("authEmail");
    el.menu = document.getElementById("authMenu");
    el.signOut = document.getElementById("authSignOut");
    if (!el.auth) return;

    el.avatar.addEventListener("error", function () {
      el.avatar.hidden = true;
      el.chip.classList.add("auth__chip--noavatar");
    });
    el.chip.addEventListener("click", function (e) {
      e.stopPropagation();
      if (el.menu.hidden) openMenu(); else closeMenu();
    });
    el.signOut.addEventListener("click", signOut);
    document.addEventListener("click", function (e) {
      if (!e.target.closest("#authUser")) closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    // Re-draw Google's button in the new language / screen size.
    document.addEventListener("fashionhub:langchange", function () { render(); });
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(renderGoogleButton, 200);
    });

    render();
    loadGoogleLibrary();
  });
})();

/* ==========================================================================
   FashionHub · Site settings
   ✏️  EDIT THIS FILE to put in your real WhatsApp number and social links.
   ========================================================================== */

window.FASHIONHUB_CONFIG = {
  // WhatsApp number in international format, digits only (no +, spaces or leading 0).
  // Example: Egyptian number 0100 123 4567  →  "201001234567"
  whatsappNumber: "201000000000",

  // How the number is shown in the footer.
  whatsappDisplay: "+20 100 000 0000",

  // Social media links (leave "" to hide an icon).
  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
    tiktok: "https://tiktok.com/"
  },

  // Language shown on first visit: "en" or "ar".
  defaultLanguage: "en",

  // Google Sign-In: paste your OAuth Client ID from Google Cloud Console
  // (looks like "1234567890-abc123.apps.googleusercontent.com").
  // While this is empty, the Google button is hidden on your live site.
  // See README.md → "Google login setup".
  googleClientId: "38427044719-9lpr5ltk8fqbdut7pj8010dboedusukb.apps.googleusercontent.com",

  // Also show Google's "One Tap" pop-up to visitors who aren't signed in.
  googleOneTap: false
};

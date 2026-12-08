# FashionHub: Landing Page

🌐 **Live site:** https://nyouakim.github.io/fashionhub-landing-V2/ (GitHub Pages, republished automatically after every push to `main`)

Landing page for **FashionHub**, a personal-shopping service that orders SHEIN items and delivers them across Egypt. Customers order through **WhatsApp**.

- **Style:** light, minimalist, teal (`#0D9488`)
- **Fonts:** Ubuntu for English, Cairo for Arabic (Google Fonts)
- **Languages:** English and Arabic, with an automatic right-to-left layout. The visitor's choice is remembered.
- **Tech:** plain HTML, CSS and JavaScript. No build step and nothing to install.

## Files

```
fashionhub-landing/
├── index.html            Page structure (all sections)
├── css/styles.css        Design: colors, layout, mobile styles
├── js/config.js          ✏️ WhatsApp number, social links, default language, Google Client ID
├── js/translations.js    ✏️ All page text in English and Arabic + WhatsApp messages
├── js/auth.js            Google login (Sign in with Google)
├── js/main.js            Language switch, WhatsApp links, menu, animations
└── assets/images/        Favicon (add your logo or photos here)
```

## Before going live

1. **Set your WhatsApp number** in `js/config.js`:
   ```js
   whatsappNumber: "201001234567",      // 0100 123 4567 → drop the 0, add 20
   whatsappDisplay: "+20 100 123 4567",
   ```
2. **Set your social links** in `js/config.js`. Leave a link as `""` to hide that icon.
3. **Replace the placeholder reviews** (Nour, Mariam, Omar) in `js/translations.js` with real customer reviews.
4. **Check the delivery time (10–20 days) and payment methods** in `js/translations.js`, and edit them to match how you really work.

## Editing text

All text lives in `js/translations.js`, which has an `en` section and an `ar` section with the same keys. Change the text in **both** sections.
The `wa.*` keys are the messages that are pre-filled when a customer taps a WhatsApp button.

## Changing colors

Edit the variables at the top of `css/styles.css` (`--teal-600` is the main color).

## Preview on your computer

Double-click `index.html`, or run a small local server:
```bash
cd fashionhub-landing
python3 -m http.server 8000
# open http://localhost:8000
```

## Put it online (free)

- **Netlify Drop:** go to https://app.netlify.com/drop and drag the `fashionhub-landing` folder in.
- **Vercel / GitHub Pages:** upload the folder as a repository and deploy it as a static site.
- You can connect a custom domain (for example `fashionhub-eg.com`) from the hosting dashboard.

## Google login setup

The header has a **Sign in with Google** button, using Google's official library.
Once a customer signs in, the header shows their name and a sign-out menu, and **every WhatsApp message includes their name and email** so you know who is ordering.

The button stays **hidden until you add a Client ID**:

1. Open the [Google Cloud Console → Clients](https://console.cloud.google.com/auth/clients) page and create a project (for example "FashionHub").
2. Fill in **Branding** (the consent screen): app name *FashionHub*, a support email, and your logo if you like. In **Audience**, publish the app so that any Google user can sign in.
3. Click **Create client** → Application type: **Web application**.
4. Under **Authorized JavaScript origins**, add every address the site runs on:
   - `http://localhost` and `http://localhost:8000` for testing on your computer
   - your live address: **`https://nyouakim.github.io`** (just the domain, without `/fashionhub-landing-V2/`)
5. Copy the **Client ID** (it ends in `.apps.googleusercontent.com`) into `js/config.js`:
   ```js
   googleClientId: "1234567890-abc123.apps.googleusercontent.com",
   googleOneTap: false,   // true = also show Google's One Tap pop-up
   ```
6. Test with `python3 -m http.server 8000`. Google sign-in **does not work** if you just double-click `index.html` (`file://`), and live sites need **https**.

**Good to know**
- Only the name, email and photo are kept, in the visitor's own browser. Nothing is sent anywhere except inside the WhatsApp message the customer chooses to send.
- There is no server, so this login is for convenience only and doesn't protect any data. If you later save orders or customer accounts, add a backend that verifies Google's ID token first.
- Since you collect names and emails, it's a good idea to add a short privacy note to the site.

## Note on the SHEIN name

The footer says that FashionHub is independent and not affiliated with SHEIN. Don't use SHEIN's logo or official product photos on the page.

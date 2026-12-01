# Keyflow, by Shree Harshith

A typing test with ghost racing, streaks, drills and achievements. Works offline, installs as an app, and (optionally) syncs your progress to your account.

Live version: https://gshreeharshith-hue.github.io/keyflow/

## 1. Try it
Open `index.html` in a browser, or visit the live link above. Everything works offline and progress is saved on the device. No account needed.

## 2. Sign-in and cloud sync (Supabase)
Sign-in is optional. Without it, Keyflow keeps "device profiles" on each computer. With it, your rank, history and records follow you to every device.

The app supports:
- **Email sign-in**: you type your email, Keyflow emails you a sign-in link (and a 6-digit code if you turn that on, step 2c). No password to remember.
- **Sign in with Apple**: needs a paid Apple Developer account (see section 3).
- **Sign out**: Account button (top right) > Sign out.

### Step by step (about 10 minutes, free)
**a. Make a Supabase project**
1. Go to https://supabase.com and sign up (the free plan is fine).
2. Click **New project**. Pick any name (for example `keyflow`), make up a database password (save it somewhere; Keyflow never needs it), choose a region near you, and click **Create new project**. Wait about a minute.

**b. Create the table**
1. In the left sidebar click **SQL Editor**, then **New query**.
2. Open `supabase.sql` from this folder, copy everything in it, paste it into the editor, and click **Run**. You should see "Success".
   (This creates one table and rules so each person can only read and change their own progress.)

**c. Email settings**
1. Left sidebar: **Authentication** > **Sign In / Providers** > **Email**: make sure it is enabled.
2. Optional, for a code as well as a link: **Authentication** > **Emails** > **Magic Link** template: add `{{ .Token }}` somewhere in the body, and save.
3. Note: Supabase's built-in email sender only allows a few emails per hour. That is fine for you and a few friends. For more, add your own email service under **Authentication** > **Emails** > **SMTP Settings**.

**d. Tell Supabase where the app lives (redirect URLs)**
Sign-in links and Apple sign-in only send people back to addresses on this list.
1. Left sidebar: **Authentication** > **URL Configuration**.
2. **Site URL**: `https://gshreeharshith-hue.github.io/keyflow/`
3. Under **Redirect URLs** click **Add URL** and add each of these:
   - `https://gshreeharshith-hue.github.io/keyflow/`
   - `http://localhost:8000/` (only if you test on your own computer with `python3 -m http.server`)
4. Click **Save**.

**e. Connect Keyflow to your project**
1. On your project's home page click **Connect** (top of the page).
2. Copy the **Project URL** (looks like `https://abcd1234.supabase.co`) and the **publishable key** (starts with `sb_publishable_`; an older `anon` key also works).
3. Paste them into `config.js` (replacing `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY`), then publish again. Or paste them into the app itself: Account > Step 1 box (saved on that device only).

**Keys: which are safe?**
- The **Project URL** and **publishable / anon key** are meant to be public. It is fine for them to be in `config.js` on GitHub; the rules from `supabase.sql` protect the data.
- The **secret key / service_role key** must **never** go in `config.js`, in this folder, or on GitHub. It bypasses all the rules. Keyflow never needs it.

## 3. Sign in with Apple (optional, needs Apple Developer, $99/year)
The button is already in the app. It starts working once you finish these steps. Apple's website changes its wording now and then; Supabase's guide is kept current: https://supabase.com/docs/guides/auth/social-login/auth-apple

1. **Join the Apple Developer Program** at https://developer.apple.com/programs/ (sign in with your Apple ID, pay $99/year, wait for approval, usually within 48 hours).
2. **Find your Team ID**: https://developer.apple.com/account > **Membership details** > **Team ID** (10 characters). Write it down.
3. **Create an App ID**: **Certificates, Identifiers & Profiles** > **Identifiers** > **+** > **App IDs** > **App**. Description `Keyflow`, Bundle ID `com.shreeharshith.keyflow`. Tick **Sign In with Apple**. Click Continue, then Register.
4. **Create a Services ID** (this is what the website uses): **Identifiers** > **+** > **Services IDs**. Description `Keyflow Web`, Identifier `com.shreeharshith.keyflow.web`. Register it, then click it, tick **Sign In with Apple**, click **Configure**:
   - Primary App ID: the Keyflow App ID from step 3.
   - **Domains and Subdomains**: your Supabase project domain, for example `abcd1234.supabase.co` (no `https://`).
   - **Return URLs**: `https://abcd1234.supabase.co/auth/v1/callback` (use your own project URL).
   - Click Next, Done, Continue, Save.
5. **Create a key**: **Keys** > **+**. Name `Keyflow Sign in with Apple`, tick **Sign In with Apple**, click **Configure**, pick the Keyflow App ID, Save, Continue, Register. **Download** the `.p8` file (Apple only lets you download it once). Note the **Key ID**.
   Keep the `.p8` file private. Do not put it in this folder or on GitHub.
6. **Turn on Apple in Supabase**: **Authentication** > **Sign In / Providers** > **Apple** > enable. Fill in:
   - **Client IDs**: `com.shreeharshith.keyflow.web` (the Services ID).
   - **Secret Key (for OAuth)**: Supabase's Apple page has a tool that makes this from your Team ID, Key ID, Services ID and the `.p8` file. Paste the result here and Save.
   - The secret expires after at most 6 months. Put a reminder in your calendar to make a new one.
7. Open the live link, click **sign in** > **Continue with Apple**. Apple sign-in only works from the https address, not from a file on your computer.

## 4. Install on Mac and Windows
**Easiest (no build):** open the live link in Chrome or Edge and click "Install" (Mac and Windows), or in Safari on Mac use File > Add to Dock. You get its own window and icon, and it works offline.

**Real installers (.dmg and .exe):** with Node 20+ installed, run `npm install`, then `npm run dist:mac` on a Mac or `npm run dist:win` on Windows. Output goes to `dist/`.
Or on GitHub: **Actions** tab > **Build desktop apps** > **Run workflow**. When it finishes, the installers are under **Artifacts** on that run's page.
To make Apple sign-in work inside the desktop app, set `keyflow.appUrl` in `package.json` to `https://gshreeharshith-hue.github.io/keyflow/`.
Unsigned apps show a warning: on Mac, right-click > Open the first time; on Windows, "More info" > "Run anyway". Removing the warnings needs paid code-signing certificates.

## For developers
- After changing `index.html`, `config.js` or other app files, bump `V` at the top of `sw.js` (for example `keyflow-v4`) so installed copies update.
- Local test: `python3 -m http.server 8000`, then open http://localhost:8000/

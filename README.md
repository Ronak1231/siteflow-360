# SiteFlow 360 – desktop app (v1.1.0)

Construction site management for Windows: design the building (floors, apartments, free-form room shapes),
then run the site (work progress, materials, deliveries with photos, requests, complaints) with PDF reports and
WhatsApp sharing. Runs fully offline – all libraries and fonts are bundled.

**Developers and AI agents: read `PROJECT_MEMORY.md` first** – it maps every file, the data model, rules and backlog.

## First sign-in
1. Start the app. The first-run screen shows the default Super Admin: username `admin`, password `Admin@123`.
2. You are forced to choose a new password straight away. Do this before anything else.
3. Open **Users & Access** to create supervisors (Super Admin only), and workers / residents (Super Admin or Supervisor).
   A temporary password is shown once; the new user must change it at first sign-in. Use *Reset password* to help anyone who is locked out.
4. Create the project, shape the building in the **Design Studio**, then **Finalize & deploy**. After that the structure is locked
   (develop mode). To change it later use **Design Changes** (Super Admin / Supervisor, reason + password required).

## Folder layout
```
app/index.html, app/css, app/js/*.js   the app (11 small modules, see PROJECT_MEMORY.md)
app/vendor, app/fonts                  bundled libraries and fonts
main.js                                Electron entry point
scripts/package.js                     builds dist/SiteFlow360-win32-x64/SiteFlow360.exe
scripts/gen-memory.js                  regenerates the file index in PROJECT_MEMORY.md
installer/siteflow360.iss              Inno Setup script (installation wizard)
tests/                                 geometry + end-to-end tests (npm test)
build.bat / run-dev.bat                one-click build / run from source
```

## 1. Test run locally from a terminal (no build)
Requires Node.js 18+ (LTS) from https://nodejs.org
```bat
cd SiteFlow360
npm install
npm test          :: optional - 33 automated checks, no browser needed
npm start         :: opens the desktop window
```
`npm run debug` opens the same window with developer tools.
Browser-only check: `cd app` then `npx serve .` and open the printed address.

## 2. Build the .exe and the installer wizard
1. Install Node.js LTS and Inno Setup 6 (https://jrsoftware.org/isdl.php).
2. Double-click `build.bat`. It installs dependencies (first run, needs internet), creates
   `dist\SiteFlow360-win32-x64\SiteFlow360.exe` and compiles `installer-output\SiteFlow360-Setup-1.1.0.exe`.
If Inno Setup is missing the .exe is still built; open `installer\siteflow360.iss` in Inno Setup and press Compile (F9).
Manual: `npm install`, `npm run package`, `"C:\Program Files (x86)\Inno Setup 6\ISCC.exe" installer\siteflow360.iss`.

## 3. Install and uninstall
Run the setup .exe. It installs per user by default (or for all users), can add a desktop shortcut and launch the app.
Uninstall from Windows Settings > Apps. Project data and accounts are stored in `%APPDATA%\SiteFlow360` and kept on uninstall.
Upgrading: run the new setup over the old one (same AppId).

## Security notes
- Passwords are salted and hashed (PBKDF2-SHA256), never stored in plain text, and the default admin must change the password on first login.
- Accounts are stored on the local PC. Someone with access to the Windows profile can read or reset the data files, so protect the PC.
  Real multi-user security needs a server (see PROJECT_MEMORY.md, backlog).
- Forgot the Super Admin password and no other admin exists? Another Super Admin can reset it. As a last resort delete the
  `s360users` entry (delete `%APPDATA%\SiteFlow360\Local Storage`) – this also removes project data, so back it up first.

## Notes
- Data is local to each PC; supervisor, owner and workers on different PCs do not share data yet.
- WhatsApp: the app opens WhatsApp with a summary and saves the PDF for you to attach (automatic sending needs the Business API + a server).
- The installer is unsigned: Windows SmartScreen may warn; use "More info > Run anyway" or sign it with a code-signing certificate.
- Third-party: three.js (MIT), jsPDF (MIT), GSAP (GreenSock standard license), Lenis (MIT), Motion (MIT), thinking-orbs (MIT, orb animation),
  DM Sans and Manrope (SIL OFL), Electron (MIT).

## 4. Optional free web demo (Vercel + Render + Neon)

The desktop app remains local-only. The optional web deployment serves `app/` from Vercel and stores demo workspaces in Neon through the API in `server/`, hosted on Render. Every browser gets a separate workspace. It expires after 24 hours without activity; opening the demo after expiry starts a fresh workspace. A daily Vercel Cron job physically deletes expired rows (so database cleanup can happen up to about 48 hours after the last activity). Render's free service may sleep, so the first visit after inactivity can take a little while.

This is a disposable public demo, **not production authentication or storage**. Visitors can change their own demo account and project, and browser storage contains a random workspace identifier. Do not enter real customer, employee, or other sensitive data.

### Deploy

1. Push the project to a GitHub repository. Create a Neon project and copy its pooled PostgreSQL connection string; keep it private.
2. In Render, create a **Web Service** from that repository:
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment variables: `DATABASE_URL` (Neon connection string), `WEB_ORIGINS=*` temporarily, and `DEMO_CLEANUP_SECRET` (a long random secret).
   The API requires a TLS-verified PostgreSQL connection. Use Neon’s standard secure connection string; do not disable certificate verification. The API creates its `demo_workspaces` table at startup; `server/schema.sql` is also available for manual setup.
3. After the Render service is live, copy its public URL (for example `https://siteflow360-api.onrender.com`). In `app/index.html`, replace the empty `window.SF_API_URL` value with that URL.
4. In Vercel, import the same repository and set the Root Directory to `app` (no build command; output directory `.`). Add these environment variables:
   - `RENDER_API_URL`: the Render service URL
   - `CRON_SECRET`: a long random secret for Vercel Cron
   - `DEMO_CLEANUP_SECRET`: exactly the same value configured on Render
   Deploy and copy the production Vercel URL.
5. In Render, replace `WEB_ORIGINS=*` with the exact production Vercel origin (for example `https://siteflow360.vercel.app`) and redeploy. Add any custom domain as another comma-separated origin if needed. Redeploy Vercel after changing `app/index.html`.
6. Confirm `https://<render-service>.onrender.com/healthz` returns `{"ok":true}`, then open the Vercel URL. The first-run demo uses the on-screen default admin credentials and requires a password change.

`app/vercel.json` runs cleanup daily at 00:00 UTC. On the Vercel Hobby plan, Cron schedules are limited to daily runs. The API also deletes an expired workspace as soon as its browser next opens it. If the API is unreachable, the app warns that changes are only local and are not being saved to the cloud.

To run the checks locally, use `npm test` at the project root and `npm test` from `server/`.

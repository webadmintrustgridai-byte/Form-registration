# TRUSTGRID.AI Recruitment Platform — Deployment & Integration Guide

## 1. Adding the TRUSTGRID.AI Logo & Automatic Favicon

You can supply the official logo in either of two ways:

1. **Static File (Recommended for Production):**
   Place your logo file inside `public/` as:
   - `public/trustgrid-logo.png` (or `.webp`, `.jpg`, or replace `public/trustgrid-logo.svg`)
   - The application automatically detects `public/trustgrid-logo.png` first, renders it in the Navbar, Footer, Hero, Success Acknowledgement, and PDF receipts, and dynamically generates a 64×64 PNG browser favicon via HTML5 Canvas (`src/lib/branding.ts`).

2. **In-App Brand Identity Manager:**
   Click **Brand Logo** in the top navigation bar to upload any PNG/SVG/JPG/WEBP logo live in the browser. It updates every logo slot and regenerates the favicon immediately.

---

## 2. Google Sheets & Google Apps Script Setup

Target Spreadsheet:
`https://docs.google.com/spreadsheets/d/1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw/edit`

1. Open the Google Spreadsheet above and ensure your Google account has **Editor** access.
2. Go to **Extensions → Apps Script**.
3. Replace the default `Code.gs` contents with [`apps-script/Code.gs`](./apps-script/Code.gs).
4. Review `CONFIG` at the top of `Code.gs`:
   - `SPREADSHEET_ID`: already set to `1AguWswYGhJuXUwJgoXwJh6LKqstP_TlS8vaHCNf3ubw`.
   - `ADMIN_API_KEY`: update to a strong secret key and match `VITE_RECRUITER_ACCESS_KEY` in `.env`.
5. Run `getOrInitSheet_` once from the Apps Script editor to authorize **Sheets**, **Drive**, and **MailApp** OAuth scopes.
6. Click **Deploy → New deployment**:
   - Select type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Copy the generated Web App URL (`https://script.google.com/macros/s/.../exec`).

---

## 3. Environment Configuration

Create a `.env` file in the project root based on `.env.example`:

```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_RECRUITER_ACCESS_KEY=TGAI-ADMIN-2028
```

---

## 4. Frontend Build & Hosting

```bash
npm install
npm run dev      # Local development
npm run build    # Production bundle (dist/)
```

Deploy `dist/` to **Vercel**, **Netlify**, **Cloudflare Pages**, or **Firebase Hosting** with SPA fallback routing (`/* -> /index.html`).

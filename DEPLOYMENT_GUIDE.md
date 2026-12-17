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
   - `ADMIN_NOTIFICATION_EMAILS`: make sure this list contains the admin inboxes that should receive new-application notifications.
5. Run `getOrInitSheet_` once from the Apps Script editor to authorize **Sheets** and **Drive**. Add `poojasri@trustgrid.ai` as a **Send mail as** alias for the Google account that owns the script, then run `verifyRecruitmentEmailConfiguration` to authorize and verify the configured Gmail alias and quota. Emails use the `TrustGrid.AI Recruitment Team` display name and `poojasri@trustgrid.ai` Reply-To; sending fails visibly if the configured alias is unavailable.
6. Run `installEmailQueueRetryTrigger` once from the Apps Script editor and approve the requested authorization. It creates an idempotent hourly retry trigger. When the daily email quota is exhausted, new messages and their attachments are stored in a private Drive folder and retried after quota becomes available. Google controls the quota; code cannot increase it. Messages that failed before this queue was deployed are not automatically recovered.
7. Click **Deploy → New deployment**:
   - Select type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
8. Copy the generated Web App URL (`https://script.google.com/macros/s/.../exec`).

### Email domain authentication and delivery

The Apps Script can verify the configured Gmail alias, sender name, Reply-To, recipient list, and available sending quota. It cannot change or conclusively verify DNS authentication or inbox delivery. A Google Workspace administrator must publish/verify the domain's SPF and DKIM records and add a DMARC policy, then confirm authentication in received-message headers (SPF/DKIM/DMARC results). DKIM selector names are Workspace-specific; use the selector shown in the Admin console rather than assuming a selector. No production email should be considered delivered merely because Apps Script accepted or queued it.

The candidate acknowledgement subject is **Application Received - TRUSTGRID.AI**. Admin notifications go to `poojasri@trustgrid.ai` and `bv@trustflow.in`; the generated application PDF is attached and linked.

---

## 3. Environment Configuration

Create a `.env` file in the project root based on `.env.example` for local development:

```env
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
VITE_RECRUITER_ACCESS_KEY=TGAI-ADMIN-2028
```

For production, also configure `VITE_GOOGLE_SCRIPT_URL` in the hosting provider's build environment, then rebuild and redeploy the site. A local `.env` file is not automatically included in Vercel, Netlify, or other hosting deployments. Without the live Apps Script URL, the application will stop before creating a draft rather than report a local-only submission as successful.

After changing `apps-script/Code.gs`, save the script and deploy a **New version** of the Web App. The frontend and Apps Script deployment must both be updated for the stored-record and email-request status to appear accurately. For new submissions, open a candidate in the Admin Dashboard to see whether the candidate and admin email requests were accepted for sending; this does not confirm inbox delivery.

### One-time all-applications PDF email

To email the combined submitted-applications PDF to the administrator addresses in `CONFIG.ADMIN_NOTIFICATION_EMAILS` at 9 PM IST today:

1. Save the updated Apps Script and confirm that `ADMIN_NOTIFICATION_EMAILS` contains only the intended admin inboxes.
2. In the Apps Script editor, select and run `scheduleAllApplicationsPdfEmailTodayAt9PmIST` once, then approve the requested permissions.
3. Check **Triggers** in Apps Script to confirm the one-time trigger was created. The report includes all submitted applications, excludes incomplete drafts, and contains applicant contact, education, MPE cut-off, skills, and status details. No candidate email addresses are added to the recipient list.

Run the scheduling function before 9 PM IST; it reports an error instead of scheduling if today's send time has already passed. Google time-based triggers can run a few minutes after the scheduled time.

---

## 4. Frontend Build & Hosting

```bash
npm install
npm run dev      # Local development
npm run build    # Production bundle (dist/)
```

Deploy `dist/` to **Vercel**, **Netlify**, **Cloudflare Pages**, or **Firebase Hosting** with SPA fallback routing (`/* -> /index.html`).

# TRUSTGRID.AI Recruitment Portal (`GET-G3`)

Enterprise recruitment & internship application platform for **TRUSTGRID.AI SDE/FDE Skill Acceleration Internship 2028** — **College Graduate Engineering Trainee (GET) - G3**.

## Key Capabilities

- **Enterprise Landing Experience**: Hero, Program Overview, Eligibility, Benefits, Career Growth Ladder, 4-Stage Selection Process, Timeline, Skills Matrix, FAQ, and Light/Dark Theme Switcher.
- **Dynamic Brand Logo & Auto-Favicon**: Drop `public/trustgrid-logo.png` or upload via the in-app **Brand Logo** manager to update all brand slots and auto-generate the browser favicon.
- **7-Step Validated Application Wizard**:
  - Sticky progress tracker, weighted completion percentage, debounced auto-save, explicit **Save Draft**, unsaved changes guard, photo preview, and PDF resume upload progress bar.
  - Full Zod + React Hook Form validation across Personal Info, Academics, Technical Skills, Dynamic Projects, Dynamic Experience, Assessment, and Declaration.
- **Google Apps Script + Sheets + Drive Backend**:
  - Atomic `LockService` duplicate email/phone prevention, `TGAI-GETG3-2028-XXXXX` ID generation, Drive photo & PDF uploads with magic-byte validation, XSS/formula-injection sanitization, honeypot anti-spam, rate limiting, and HTML confirmation emails.
- **Recruiter Analytics Dashboard (`/recruiter`)**:
  - Live Recharts analytics (Domain, Skill, State, Top Colleges), search & multi-filter table, candidate detail modal, embedded resume/photo viewers, CSV export, and `.xlsx` Excel export.
- **Acknowledgement & PDF Receipt (`/success`)**:
  - Instant confirmation screen with downloadable PDF acknowledgement (`jspdf`) and print view.

See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for Google Apps Script and environment setup.

# amer-porichoi — Client (Embroidery & Fashion Design HRMS)

Next.js (App Router, TypeScript) front end for the **amer-porichoi** embroidery studio HRMS in Kolkata, West Bengal (IST `Asia/Kolkata`, currency INR).

## Features

- Admin workspace: dashboard, employees, attendance, biometric CSV import, leave, overtime, holidays, payroll, salary structures, settings, announcements, audit logs.
- Employee self-service portal: attendance, leave, overtime, payroll/payslips, ID card PDF, profile photo, holidays.
- Studio schedule support: default shift **10:00–18:00**, designer shift **11:00–19:00**, Sunday weekly off, Saturday duty **6–7 hours** (under 6 hours is marked late).
- Attendance summary download: December 1–5, 2026 project attendance CSV for all 36 staff is linked from the admin dashboard and admin attendance page.

## December 1–5, 2026 Attendance Summary CSV

- File served by the app: `public/reports/attendance-summary-2026-12-01_to_2026-12-05.csv`
- Admin download URL: `/reports/attendance-summary-2026-12-01_to_2026-12-05.csv`
- 180 rows (36 employees × 5 days, Tue Dec 1 – Sat Dec 5, 2026), 18 columns: employee code, name, department, designation, date, day, shift, check-in/check-out (IST), worked minutes/hours, status, lateness, early departure and overtime minutes.
- Report metadata lives in `src/lib/attendance-reports.ts`; the download UI is `src/components/shared/attendance-report-download.tsx`.
- Validate the committed CSV with `npm run verify:attendance-csv`.

### Single-day biometric punch CSVs

Import-ready files for December 1–3, December 7–12, December 14–18, and December 28–31, 2026, using the biometric upload columns `biometricId,date,time,punchType` (`BIO-1001`–`BIO-1036`, 72 punch rows per day):

- `public/reports/attendance-summary-2026-12-01.csv`
- `public/reports/attendance-summary-2026-12-02.csv`
- `public/reports/attendance-summary-2026-12-03.csv`
- `public/reports/attendance-summary-2026-12-07.csv`
- `public/reports/attendance-summary-2026-12-08.csv`
- `public/reports/attendance-summary-2026-12-09.csv`
- `public/reports/attendance-summary-2026-12-10.csv`
- `public/reports/attendance-summary-2026-12-11.csv`
- `public/reports/attendance-summary-2026-12-12.csv`
- `public/reports/attendance-summary-2026-12-14.csv`
- `public/reports/attendance-summary-2026-12-15.csv`
- `public/reports/attendance-summary-2026-12-16.csv`
- `public/reports/attendance-summary-2026-12-17.csv`
- `public/reports/attendance-summary-2026-12-18.csv`
- `public/reports/attendance-summary-2026-12-28.csv`
- `public/reports/attendance-summary-2026-12-29.csv`
- `public/reports/attendance-summary-2026-12-30.csv`
- `public/reports/attendance-summary-2026-12-31.csv`

## Screenshots

Captured from the live client site at https://amer-porichoi-studio.vercel.app.

### 30-second client site walkthrough

[![Watch the 30-second client site walkthrough](docs/screenshots/admin-dashboard.png)](docs/videos/client-site-demo.mp4)

<video controls muted playsinline width="100%" poster="docs/screenshots/admin-dashboard.png">
  <source src="docs/videos/client-site-demo.mp4" type="video/mp4" />
  <a href="docs/videos/client-site-demo.mp4">Watch the 30-second client site walkthrough</a>
</video>

_Covers sign-in, admin dashboard, attendance management, biometric CSV import, employees, and payroll._

Video file: `docs/videos/client-site-demo.mp4` (30 seconds, 1440×900, H.264 MP4).

### Sign in

![amer-porichoi sign in page](docs/screenshots/login.png)

### Admin dashboard

![amer-porichoi admin dashboard](docs/screenshots/admin-dashboard.png)

### Attendance management

![amer-porichoi attendance management](docs/screenshots/admin-attendance.png)

## Local Development

```bash
cp .env.example .env.local
npm install --legacy-peer-deps
npm run dev
```

Open `http://localhost:3000`.

Environment variables (`.env.local`):

```bash
NEXT_PUBLIC_API_ORIGIN=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Start production server on port 3000 |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run verify:attendance-csv` | Validate the Dec 1–5 attendance summary CSV asset |

## Live Deployment

- App: https://amer-porichoi-studio.vercel.app
- API: https://amer-porichoi-studio-api.vercel.app

Demo admin login: `admin@smartworkforce.io` / `Admin@12345`.

# Project Overview

## Goal
Build **ParulConnect** — a smart campus lost & found platform for Parul University that enables students and staff to report, search, and recover lost items using AI-powered matching and real-time notifications.

## Tech Stack
Frontend: React 19 + Vite + TypeScript
Styling: TailwindCSS 4
Charts: Recharts
Icons: Lucide React
Routing: React Router DOM v7
Auth: Mock credential-based (email + password) — no backend yet
Database: In-memory state (mock data via `mockData.ts`)
AI (simulated): Gemini AI tag simulation via `aiTagged` + `matchScore` fields

## Core Features
- Student Dashboard — browse live feed, search/filter, post items, edit own items
- Admin Dashboard — analytics charts, live feed management, resolve items, reports table
- Notification System — bell icon dropdown, toast pop-ups, read/unread tracking
- Item Cards — image, status badge, AI tag, match score, category color coding
- Post Item Modal — form to report a new Lost or Found item
- Edit Item Modal — update existing item details
- Login Page — dual role (Student / Admin) with credential validation

## Constraints
- No backend or database — all state is in-memory (React state + mock data)
- All images loaded from Pexels / Unsplash CDN
- Must remain a single-file deployable SPA (vite-plugin-singlefile)
- Mobile-responsive at all breakpoints
- Color palette anchored to Parul University brand: `#7B1C1C` (dark red)

## Definition of Done
- All core features work without console errors
- Both Student and Admin roles have full, independently usable dashboards
- Notifications trigger correctly on item post, edit, and resolve
- App builds cleanly with `npm run build`
- UI is fully responsive on mobile and desktop

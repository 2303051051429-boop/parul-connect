# Architecture Decisions

---

## ADR-001: Frontend Framework — Vite + React + TypeScript
**Date:** 2025-06-17
**Status:** Accepted
**Decision:** Use Vite as the build tool with React 19 and TypeScript.
**Rationale:** Fast HMR, excellent DX, first-class TypeScript support, single-file output via `vite-plugin-singlefile`.
**Alternatives considered:** Next.js (overkill for SPA), CRA (deprecated/slow).

---

## ADR-002: Styling — TailwindCSS 4
**Date:** 2025-06-17
**Status:** Accepted
**Decision:** Use TailwindCSS v4 with the `@tailwindcss/vite` plugin.
**Rationale:** Rapid UI development, no CSS file explosion, strong utility ecosystem.
**Alternatives considered:** Vanilla CSS (too slow), MUI (too opinionated).

---

## ADR-003: No Backend (Mock Data)
**Date:** 2025-06-18
**Status:** Accepted
**Decision:** All data lives in React state seeded from `src/data/mockData.ts`.
**Rationale:** Enables full client-side demo without server infrastructure.
**Trade-off:** Data resets on page reload; no real persistence.
**Future:** Replace mock state with Firebase Firestore or Supabase.

---

## ADR-004: Notification System — Context-based
**Date:** 2025-06-28
**Status:** Accepted
**Decision:** `NotificationContext` manages both bell-dropdown notifications and bottom-right toast queue.
**Rationale:** Decoupled from pages, reusable across Student and Admin dashboards.
**Design:** Toasts auto-dismiss after 4 seconds; notifications persist until cleared.

---

## ADR-005: Chart Library — Recharts
**Date:** 2025-06-19
**Status:** Accepted
**Decision:** Use Recharts for Bar, Pie, and Line charts in Admin Dashboard.
**Rationale:** React-first, composable API, responsive container support. Matches React 19.
**Alternatives considered:** Chart.js (imperative), Victory (heavier bundle).

---

## ADR-006: Color System — Parul University Brand
**Date:** 2025-06-17
**Status:** Accepted
**Decision:** Primary color set to `#7B1C1C` (dark maroon). Admin uses deep purple gradient `#2D1B69–#3D2070`.
**Rationale:** Reflects the Parul University brand identity.

---

## ADR-007: Antigravity AI Dev System Page
**Date:** 2026-02-28
**Status:** Accepted
**Decision:** Added `AntigravitySystem` as a new internal page accessible from the Navbar.
**Rationale:** Embedded the full solo-dev workflow tool (GSD Planner, Task Board, Ralph Loop, CodeRabbit review) directly into the app as a productivity overlay.

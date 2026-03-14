# Task List

---

## Module: Authentication

### Task 1 — Login Page UI
**Description:** Build the dual-role login page with email, password, and role selector.
**Expected Output:** A styled form that submits credentials and routes to the correct dashboard.
**Validation Method:** Student credentials → Student Dashboard; Admin credentials → Admin Dashboard; wrong creds → error shown.
**Status:** ✅ Complete

### Task 2 — Login Route Logic
**Description:** Implement `login()` in `AppContext` that validates credentials against `CREDENTIALS` map.
**Expected Output:** Returns `true` on match, `false` on failure. Sets `currentUser` and `page`.
**Validation Method:** Incorrect password does not navigate. Correct password navigates within <100ms.
**Status:** ✅ Complete

### Task 3 — Logout
**Description:** Implement `logout()` that clears user state and resets page to `'login'`.
**Expected Output:** Clicking Sign Out in Navbar returns to the Login Page.
**Validation Method:** After logout, going back in browser history does not re-enter dashboard.
**Status:** ✅ Complete

---

## Module: Item Management

### Task 4 — Item Types
**Description:** Define `Item`, `User`, `Category`, `ItemStatus` TypeScript interfaces.
**Expected Output:** `src/types/index.ts` exports all types, no type errors.
**Validation Method:** TypeScript compiler passes `tsc --noEmit`.
**Status:** ✅ Complete

### Task 5 — Mock Data
**Description:** Create 12 seed items and 5 users in `mockData.ts`.
**Expected Output:** Items cover all categories, mix of Lost/Found/Resolved statuses.
**Validation Method:** Dashboard loads 12 items on initial render.
**Status:** ✅ Complete

### Task 6 — Post Item Modal
**Description:** Build form modal to report a new Lost or Found item with title, category, location, description, image URL.
**Expected Output:** Submitting adds item to state and fires a notification.
**Validation Method:** New item appears at top of Live Feed immediately after submitting.
**Status:** ✅ Complete

### Task 7 — Edit Item Modal
**Description:** Build pre-filled edit form for existing items (Admin or item owner only).
**Expected Output:** Changes persist in state and trigger an `info` notification.
**Validation Method:** Edited item title/status updates correctly in all views.
**Status:** ✅ Complete

### Task 8 — Resolve Item
**Description:** Admin can mark any item as `'Resolved'` from Live Feed or Reports table.
**Expected Output:** Status changes to Resolved, item removed from unresolved filter, success notification fires.
**Validation Method:** 700ms optimistic delay then UI updates. KPI counts recalculate.
**Status:** ✅ Complete

---

## Module: Student Dashboard

### Task 9 — Student Dashboard Layout
**Description:** Build the student-facing dashboard with welcome banner, KPI metrics, search, filters, and item grid.
**Expected Output:** Fully responsive grid with category chip filters and status filter.
**Validation Method:** Category/status filters narrow the grid in real-time. Search matches title, description, and location.
**Status:** ✅ Complete

---

## Module: Admin Dashboard

### Task 10 — Admin Dashboard Layout
**Description:** Build admin dashboard with tabbed navigation (Analytics / Live Feed / Recent Reports).
**Expected Output:** Three fully functional tabs each with distinct content.
**Validation Method:** Tab switching animates in content. Each tab shows correct data.
**Status:** ✅ Complete

### Task 11 — Analytics Charts
**Description:** Add Bar (Activity by Category), Pie (Status Distribution), and Line (Weekly Trend) charts.
**Expected Output:** Charts render responsively using Recharts.
**Validation Method:** Charts display on Analytics tab with correct labels and data.
**Status:** ✅ Complete

---

## Module: Notifications

### Task 12 — Notification Context
**Description:** Create `NotificationContext` with `addNotification`, `markAllRead`, `clearAll`, and toast queue.
**Expected Output:** Notifications and toasts accessible globally.
**Validation Method:** `useNotifications()` hook works from any component inside `NotificationProvider`.
**Status:** ✅ Complete

### Task 13 — Bell Dropdown
**Description:** Add notification bell to Navbar with unread count badge and dropdown list.
**Expected Output:** Badge shows count. Dropdown lists notifications with timeAgo. Mark all read and clear all work.
**Validation Method:** Posting an item increments the badge. Clicking Mark All Read zeroes the badge.
**Status:** ✅ Complete

### Task 14 — Toast System
**Description:** Build `ToastContainer` that renders bottom-right toast pop-ups with slide-in animation.
**Expected Output:** Toasts appear on item add/resolve/edit and auto-dismiss after 4 seconds.
**Validation Method:** Toast appears within 100ms of action. Disappears automatically after 4s.
**Status:** ✅ Complete

---

## Module: Antigravity AI Dev System (NEW)

### Task 15 — Antigravity System Page
**Description:** Build the full interactive `AntigravitySystem.tsx` page with 8 tabbed sections.
**Expected Output:** Page loads from Navbar button. All interactive tools (builders, checklist, task board) work.
**Validation Method:** Each tab renders without errors. Generated prompts copy to clipboard correctly.
**Status:** 🔄 In Progress

### Task 16 — Integrate Antigravity into Routing
**Description:** Add `'antigravity'` page to `AppContext` and wire up route in `App.tsx` and Navbar.
**Expected Output:** Navbar shows "AI Dev System" button that navigates to the Antigravity page.
**Validation Method:** Button visible when logged in (both roles). Click navigates to the page.
**Status:** 🔄 In Progress

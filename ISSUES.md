# Issues Tracker

---

## Open Issues

### ISSUE-003 — Notification auto-dismiss timer resets on new toast
**Reported:** 2026-02-28
**Severity:** Medium
**Status:** Open
**Description:** When multiple toasts appear in quick succession, the `useEffect` in `NotificationContext` re-runs for all toasts each time a new one is added, resetting older timers.
**Reproduction:** Post two items in rapid succession — first toast may stay longer than 4 s.
**Fix:** Track individual toast timers with a `useRef` map instead of re-running effect on the full array.

---

### ISSUE-004 — Image fallback flickers on slow connections
**Reported:** 2026-02-28
**Severity:** Low
**Status:** Open
**Description:** `ItemCard` image `onError` fallback to an Unsplash placeholder causes a visible flicker.
**Fix:** Use a blur placeholder `data:` URI as `src` and swap on load, or use a CSS background placeholder.

---

## Resolved Issues

### ISSUE-001 — Notifications not triggering
**Reported:** 2026-02-28
**Severity:** High
**Status:** Resolved ✅
**Description:** `addNotification` was not being called when items were posted/resolved because `AppContext` was wrapped outside `NotificationProvider`, making `useNotifications` throw.
**Fix:** Moved `NotificationProvider` to wrap `AppProvider` in `App.tsx`.

### ISSUE-002 — Toast animation not playing on re-render
**Reported:** 2026-02-28
**Severity:** Low
**Status:** Resolved ✅
**Description:** The `slideInRight` CSS animation defined in `ToastContainer` inline `<style>` tag was not applying because the class name `animate-bounce-in` didn't exist in Tailwind.
**Fix:** Applied `style={{ animation: 'slideInRight 0.3s ease-out' }}` directly on the toast `div` instead of relying on a missing Tailwind class.

# Specification

## Summary
**Goal:** Deliver the GCU EventPulse MVP for campus event management with a consistent theme, role-based access via Internet Identity, full event lifecycle (creation→approval→publishing), venue booking with collision detection, registrations + QR check-in, reporting, notifications, and student-facing responsive pages.

**Planned changes:**
- Create and apply a consistent Tailwind + shadcn visual theme (non-blue/non-purple palette) across all dashboard and student-facing pages, using a shared shell (sidebar + top header).
- Implement Internet Identity sign-in/out and role-based authorization (Super Admin, Event Manager, Approver, Attendee), including an admin UI to view users and assign roles.
- Build a single Motoko actor with stable persistence and typed APIs for venues, events, approvals, registrations, check-ins, budgets/expenses, activity log, clubs/societies, feedback, notifications, volunteers/equipment, and certificates.
- Implement dashboard routing and role-aware navigation: Overview, My Events, Calendar, Venue Booking, Approvals (with pending count badge), Reports, Settings.
- Build Overview with KPI cards, monthly calendar for confirmed events, and recent activity log feed from backend data.
- Implement multi-step Create New Event wizard with Draft save, submit-for-approval, banner upload (max size documented), venue selection with availability feedback, equipment requests, and budget request.
- Implement approval workflow with budget threshold routing (> ₹10,000 to Dean; otherwise Faculty Coordinator), approver actions (approve/reject + comments), and status transitions.
- Implement venue CRUD (admin) and server-side collision checks to prevent overlapping bookings; add venue schedule/conflict UI.
- Implement registrations (RSVP) with searchable lists, CSV export, and bulk in-app reminders recorded as notification entries.
- Implement per-registration QR generation, restricted scanner mode using device camera, check-in recording with duplicate prevention, and a check-in monitor with polling updates.
- Implement resources/logistics management: equipment requests and volunteer creation/assignment with role and shift time; show in event detail.
- Implement financial module: requested/approved budgets (INR) and expense tracking with invoice uploads; show totals and warnings when exceeding approved budget, with backend enforcement (documented behavior).
- Implement reports for Admin/Super Admin with date range selection, at least three summaries (events, attendance, financial), and CSV export.
- Implement responsive student-facing pages: Campus Feed, event details + register, Wallet (QR tickets), Clubs & Societies follow/unfollow + feed filter, and post-event feedback submission/manager visibility.
- Implement certificate generation for checked-in attendees only, with unique certificate id and backend-verifiable records.
- Add in-app notifications center with unread count and read/unread management; create notifications for key flows (e.g., approval requested, reminders).
- Add optional local-development seeding for venues, clubs, and sample events without overwriting existing data unless explicitly reset.
- Add generated static frontend assets (logo, default banner, category icons) stored under `frontend/public/assets/generated` and used throughout the UI (fallback banner when none uploaded).

**User-visible outcome:** Users can sign in with Internet Identity and, based on role, create and manage events, submit and process approvals, book venues without conflicts, register attendees, scan QR codes for check-in, manage budgets/expenses and resources, view reports, receive in-app notifications, and use mobile-friendly student pages including feed, wallet tickets, feedback, and downloadable certificates (after check-in).

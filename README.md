# SlotBite — Break-Aware College Canteen Pre-Orders & Token Board

**SlotBite** is a responsive, real-time web application built specifically for **10–15 minute college canteen breaks**. It eliminates break-time counter congestion by letting students pre-order during class into capped **5-minute pickup slots**, while giving canteen vendors an **aggregated batch-cooking board** and **1-tap token verification**.

---

## Table of Contents

1. [Why SlotBite?](#why-slotbite)
2. [Authentication & Demo Accounts](#authentication--demo-accounts)
3. [Student Dashboard Features](#student-dashboard-features)
4. [Vendor Dashboard Features](#vendor-dashboard-features)
5. [Real-Time Cross-Window Synchronization](#real-time-cross-window-synchronization)
6. [Design System & Color Palette](#design-system--color-palette)
7. [Tech Stack](#tech-stack)
8. [Getting Started (Run Locally)](#getting-started-run-locally)
9. [Live Two-Window Demo Walkthrough](#live-two-window-demo-walkthrough)
10. [Research & Testing Mode](#research--testing-mode)
11. [Project File Structure](#project-file-structure)

---

## Why SlotBite?

During short college recesses:
- **Counter Bottlenecks:** 30+ students arrive at once shouting orders simultaneously.
- **Payment Stalls:** Manual UPI/cash confirmations block the pickup counter.
- **Reactive Cooking:** Kitchen staff cook order-by-order instead of preparing in predictable batches.
- **Abandoned Orders:** Students leave empty-handed when the next lecture bell approaches.

**SlotBite solves this with four synchronized pillars:**
1. **Break-Aware Slot Reservations:** Students pick their upcoming class break and book a capacity-capped 5-minute pickup window.
2. **Batch Kitchen Prep Board:** Vendors see aggregated item totals per slot (e.g., *10:50–10:55: 14× Samosa, 9× Chai*) instead of isolated single tickets.
3. **Digital Boarding-Pass Tokens:** Every order generates a unique token (`B-14`, `B-15`, etc.) with a scannable SVG QR code, live status tracker, hold countdown, and a **Running Late (+5m)** extension.
4. **Anti-Duplicate Counter Verification:** Vendors verify handovers in one tap and automatically block duplicate, released, or already-collected tokens.

---

## Authentication & Demo Accounts

SlotBite opens on a clean, centered **Login & Sign Up Dialog** (`src/components/auth/AuthPage.jsx`) styled with the same warm-cream and deep-teal design language.

### Built-In Demo Accounts

Use the 1-click **Student Demo** / **Vendor Demo** buttons at the bottom of the dialog, or sign in manually with these credentials:

| Role | Name / Canteen | Email | Phone / Roll No. | Password | What It Demonstrates |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Student 1** | **Aarav Mehta** | `aarav@campus.edu` | `9820145890` / `23BCE1048` | `student123` | Active order (`B-14`, `PREPARING`), saved favorites, and 1-tap reorder. |
| **Student 2** | **Priya Sharma** | `priya@campus.edu` | `9845012345` / `23ECE1102` | `student123` | Active ready order (`B-15`, `READY`) triggering the live sticky pickup banner. |
| **Vendor** | **Mahesh Bhai** (`Campus Central Canteen · Counter #2`) | `vendor@slotbite.edu` | `9820011223` | `vendor123` | Full kitchen board with live batch prep, pickup verification, capacity & analytics. |

### Sign Up & Persistence
- Switch to **Sign up** and choose either **Student** or **Vendor**:
  - **Student Sign Up:** Full name, Roll number, Campus email, Phone number, and Password (with live password-strength meter).
  - **Vendor Sign Up:** Staff/manager name, Canteen/stall name, Work email, Contact phone, Counter label, Operating hours, Pickup location, and Password.
- Newly registered accounts are persisted in `localStorage` (`slotbite_accounts`) alongside the active session (`slotbite_auth_session`), so refreshing the page preserves your login.
- You can sign out anytime from the **Profile Avatar menu** in the top header, or switch directly between Student View and Vendor Board for rapid single-device demos.

---

## Student Dashboard Features

- **Break Timetable Selector (`BreakSelector.jsx`):** Choose from configured breaks (*Morning Recess 10:50–11:05*, *Lunch Break 12:45–13:30*, *Afternoon Chai Break 15:15–15:30*) or custom breaks added by the vendor.
- **5-Minute Pickup Slot Picker (`SlotPicker.jsx`):** Live slot capacity meters (*plenty*, *filling*, *full*) that automatically disable full slots and suggest the nearest available window.
- **Smart Menu Catalog (`MenuCatalog.jsx`, `MenuItemCard.jsx`):**
  - Fast-moving items prioritized first, with `< 2 min` prep-time filter, category filters (*Quick Bites*, *Sandwiches*, *Rolls*, *Beverages*), and search.
  - Real-time stock counters that auto-disable sold-out items.
  - Heart bookmarking into the **Saved** tab.
- **"Your Usual" One-Tap Reorder (`ReorderCard.jsx`):** Quickly re-adds your most recent order items to the cart if available.
- **3-Tap Checkout & Mock UPI Gateway (`CartDrawer.jsx`, `MockUPIPayment.jsx`):** Simulated fintech UPI flow with an optional *"Simulate Payment Failure"* toggle for testing safe failure recovery.
- **Digital Boarding Pass (`TokenPass.jsx`):**
  - High-contrast `JetBrains Mono` token number + vector SVG QR code (`qrGenerator.jsx`).
  - Live progress tracker (`Received` → `Preparing` → `Ready` → `Collected`).
  - Live pickup hold countdown timer with a one-time **Running Late (+5m)** hold extension.
  - Sticky **Ready for Pickup** banner across all student tabs + Web Audio API chime (`sound.js`) and **Notification Drawer**.

---

## Vendor Dashboard Features

- **Live Batch Prep Board (`LivePrepBoard.jsx`):** Groups active orders by 5-minute pickup slot and aggregates total item quantities to cook in batches, with 1-tap slot-wide readiness actions.
- **Pickup Verification (`PickupVerification.jsx`):** Search or tap a ready token chip to verify handover in 1 tap. Prevents duplicate handovers on already-collected, cancelled, or expired/released tokens.
- **Order Queue (`OrderQueue.jsx`):** Individual order view with status updates (`RECEIVED` → `PREPARING` → `READY` → `COLLECTED`), `+5m hold` indicators, and item-swap support.
- **Capacity & Rush Controls (`CapacityControl.jsx`):** Configure max orders per 5-min slot, toggle **Rush Mode**, pause/resume new pre-orders with a custom notice, and add/edit/delete break windows with overlap validation.
- **Menu & Stock Manager (`MenuManager.jsx`):** Toggle item availability, adjust live stock counts, prices, and prep times in real time.
- **Walk-In Counter (`WalkInCounter.jsx`):** Track walk-up counter traffic alongside pre-orders.
- **Kitchen Analytics (`AnalyticsDashboard.jsx`):** Pre-order revenue, average pickup turnaround vs. 5-minute target, extra students served estimate, no-show rate, break distribution, and top-selling items.
- **Vendor Profile (`VendorProfile.jsx`):** Manage canteen name, staff name, counter label, operating hours, contact phone, and pickup location (reflected immediately on student boarding passes).

---

## Real-Time Cross-Window Synchronization

SlotBite requires **no backend server** to demonstrate real-time multi-user sync:
- Powered by the browser's native **`BroadcastChannel` (`slotbite_realtime_sync`)** plus **`localStorage` `storage` event fallbacks** inside `src/context/AppStateContext.jsx`.
- Placing an order, changing order status, toggling stock, pausing pre-orders, or updating vendor details in one tab updates the other open browser window instantaneously.
- Audio chimes are synthesized cleanly via the **Web Audio API** (`src/utils/sound.js`), and QR codes are rendered as pure inline **SVG matrices** (`src/utils/qrGenerator.jsx`) with zero external network dependencies.

---

## Design System & Color Palette

Defined in `tailwind.config.js` and `src/styles/theme.css`:

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| **Cream (`cream`)** | `#F8F4EC` | Warm page background across auth, student, and vendor views |
| **Surface (`surface`)** | `#FFFFFF` | Elevated cards, drawers, and modals |
| **Deep Teal (`teal`)** | `#2F6F62` | Primary actions, active pills, brand mark, focus rings |
| **Ink (`ink`)** | `#1F2A33` / `#55616D` | High-contrast headings and secondary body copy |
| **Sage (`sage`)** | `#DCEBE0` (border `#BCD5C3`) | Student portal accents, Ready status, selected slots |
| **Peach (`peach`)** | `#FBE0CF` (border `#F5C7A8`) | Vendor portal accents, Preparing status, quick highlights |
| **Sky (`sky`)** | `#DCE9F5` (border `#BFD6EC`) | Info banners, sync badges, beverage tags |
| **Butter (`butter`)** | `#F8EDC8` (border `#EEDCA3`) | Demo badges, offers, cart highlights |
| **Rose (`rose`)** | `#F4D3D3` (border `#E7AFAF`) | Validation errors, full-slot warnings, sign-out hover |
| **Typography** | *Plus Jakarta Sans* & *JetBrains Mono* | UI copy and monospace token numbers / timestamps |

---

## Tech Stack

- **Framework:** React 18 (`react`, `react-dom`)
- **Build Tool:** Vite 5 (`@vitejs/plugin-react`)
- **Styling:** Tailwind CSS 3 + custom CSS variables (`src/styles/theme.css`)
- **Icons:** `lucide-react`
- **Celebration Effects:** `canvas-confetti`
- **Browser APIs:** `BroadcastChannel`, `localStorage`, Web Audio API, Clipboard API

---

## Getting Started (Run Locally)

### Prerequisites
- **Node.js** 18+ and **npm**

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open the URL printed by Vite (typically `http://localhost:5173`).

### 3. Production Build & Preview
```bash
npm run build
npm run preview
```

---

## Live Two-Window Demo Walkthrough

1. **Open Two Browser Windows Side-by-Side** at `http://localhost:5173`:
   - **Window 1 (Left):** Click **Enter Student** on **Aarav Mehta** (or sign up as a new student).
   - **Window 2 (Right):** Click **Enter Vendor** on **Campus Central Canteen** (`vendor@slotbite.edu` / `vendor123`).
2. **Place an Order (Student Window):**
   - Select **Morning Recess (10:50 - 11:05)** and slot **10:55 - 11:00**.
   - Add **2× Crispy Samosa** and **1× Special Masala Chai** to your cart.
   - Click **View order & pay** → **Pay with UPI** → complete demo payment.
   - A new digital boarding pass token (e.g., `B-18`) appears with a QR code and live hold countdown.
3. **Prepare & Verify (Vendor Window):**
   - Watch **Live batch board** update immediately without refreshing.
   - Move the order to **Preparing** and then **Ready** — the Student window immediately plays a chime and displays the sticky **Ready for Pickup** banner.
   - Go to **Pickup verification**, tap the ready token pill, and verify handover. Try verifying the same token again to demonstrate duplicate-collection protection.

---

## Research & Testing Mode

`ResearchContext` (`src/context/ResearchContext.jsx`) and `TestModeHud` (`src/components/research/TestModeHud.jsx`) provide built-in usability research tools when `slotbite_test_mode_active` is enabled (`true` in `localStorage`):
- **Event Audit Logs (`EventLogModal.jsx`):** Timestamped log of logins, signups, orders, status transitions, and verifications with **CSV export** (`exportCsv.js`).
- **Field Observation Counter (`ObservationCounter.jsx`):** Record canteen queue length, service rate (people/min), average wait time, and field notes with **CSV export**.
- **Expire Hold Trigger:** Simulate hold expiration directly from the Research HUD to test auto-release behavior.

---

## Project File Structure

```text
SLOTBITE/
├── index.html
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx                            # Auth gate + Student/Vendor layout router
    ├── styles/
    │   └── theme.css                      # Single source of truth for CSS variables & utilities
    ├── types/
    │   └── index.js                       # Seed menu, breaks, orders, settings & DEMO_ACCOUNTS
    ├── context/
    │   ├── AppStateContext.jsx            # Auth, accounts, orders, cart & BroadcastChannel sync
    │   └── ResearchContext.jsx            # Event audit logs, time-on-task & field observations
    ├── utils/
    │   ├── exportCsv.js                   # CSV serializer & file download helper
    │   ├── qrGenerator.jsx                # Pure inline SVG QR code renderer
    │   └── sound.js                       # Web Audio API notification & chime synthesizer
    └── components/
        ├── auth/
        │   └── AuthPage.jsx               # Login & Sign Up portal with 1-click Demo Accounts
        ├── common/
        │   ├── Badge.jsx                  # Pastel status badges
        │   ├── ErrorBoundary.jsx          # Graceful React error boundary
        │   ├── Header.jsx                 # Wordmark, break pill, notifications, profile & sign out
        │   ├── LandingScreen.jsx          # 2-card role intro screen
        │   ├── NotificationDrawer.jsx     # Slide-over notification center
        │   └── RoleModal.jsx              # Quick profile & role details editor
        ├── student/
        │   ├── StudentLayout.jsx          # Ready banner, tabs, floating cart bar & mobile nav
        │   ├── BreakSelector.jsx          # Upcoming break timetable strip
        │   ├── SlotPicker.jsx             # 5-minute windows with live capacity meters
        │   ├── MenuCatalog.jsx            # Search, <2m filter, category chips & grid
        │   ├── MenuItemCard.jsx           # Item card with prep badge, stock & favorites
        │   ├── ReorderCard.jsx            # "Your usual" 1-tap reorder strip
        │   ├── CartDrawer.jsx             # Slide-over cart & checkout flow
        │   ├── MockUPIPayment.jsx         # Simulated UPI payment & failure test toggle
        │   ├── TokenPass.jsx              # Digital boarding pass, QR, countdown & +5m hold
        │   └── OrderHistory.jsx           # Past orders & token pass launcher
        ├── vendor/
        │   ├── VendorLayout.jsx           # Kitchen sidebar & mobile horizontal tab strip
        │   ├── LivePrepBoard.jsx          # Slot-grouped aggregated batch cooklist
        │   ├── PickupVerification.jsx     # 1-tap token verification & duplicate protection
        │   ├── OrderQueue.jsx             # Order queue & bulk slot ready actions
        │   ├── CapacityControl.jsx        # Slot capacity, rush mode, pause & break manager
        │   ├── MenuManager.jsx            # Stock, availability, price & prep time controls
        │   ├── WalkInCounter.jsx          # Walk-up counter traffic tracker
        │   ├── AnalyticsDashboard.jsx     # Revenue, turnaround, no-show & top items
        │   └── VendorProfile.jsx          # Counter & canteen profile editor
        └── research/
            ├── TestModeHud.jsx            # Floating research dock
            ├── EventLogModal.jsx          # Event audit table & CSV export
            └── ObservationCounter.jsx     # Field observation logger & CSV export
```

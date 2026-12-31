# Planiva — Student Festival Planner

**Planiva** is a complete, offline-first mobile festival planner built with **React Native**, **Expo (SDK 58)**, and **TypeScript** (no Flutter) designed specifically for students organizing college and campus festivals.

## Features (v1.0.0 — Full Integration)

- **Secure Local Auth & Personal Profile**
  - Dedicated **Login** & **User Registration** screens with **Full Name**, **Email**, and **Password** authentication, live password strength indicator, per-user random salt + multi-round SHA-256 hashing (`expo-crypto`), `expo-secure-store` storage on Android/iOS (AsyncStorage fallback on web), and a 5-attempt cooldown lockout.
  - Full-screen editable **My Profile** page (Name, Email, College/Department, Role/Club Position, Bio, personal stats, and Sign Out).
- **Branded Home Screen & Festival Showcase**
  - Custom **PLANIVA** logo emblem & hero banner with personalized greeting.
  - Horizontal festival showcase carousel with bespoke offline cover artwork (`assets/festivals/`), live countdowns, **Active** switcher, and instant **Favorite** heart toggles.
  - Separate **Saved Favorites** section on **Home** plus dedicated **Favorites** modal.
  - Live **Festival Search** by name, category, campus, or tagline across **Home**, **Dashboard**, and the **Festival Switcher**.
- **Festival Categories & Heritage Information**
  - Categories: **Cultural**, **Traditional**, **Native**, **Music**, **Tech**, **Sports**, **Food**, and **Workshop**.
  - Preloaded fests: *Aurora Fest* (`Cultural`), *Harvest Utsav* (`Traditional`), *Native Roots Day* (`Native`), and *TechSprint Day* (`Tech`).
  - Curated **History & Origins**, **Importance & Meaning**, **Key Traditions**, **Celebration Details** (timing, attire & decor, signature foods, activities), and fun facts for every category.
- **Individual Festival Details Pages**
  - Full-bleed cover image hero, full date range & countdown, venue & team summary, description, planning progress bars, events lineup, milestones list, and heritage guide.
- **Festival Planning, Editing & Safe Deletion**
  - Create & edit **any** festival plan with live cover preview, name, category, description, venue, quick date/duration presets, `endDate >= startDate` validation, team size, budget, currency, theme color, and optional **4 starter tasks**.
  - Cross-platform **Confirmation Dialog** before deleting any festival plan (showing exact counts of linked events, tasks, milestones, and expenses).
- **Dashboard, Progress Reports & Upcoming Activities**
  - Dedicated **Dashboard** tab with overall progress hero, 4-tile KPI summary, per-festival plan progress cards, scope switcher (*All Festivals* vs. active fest), and priority breakdown.
  - Unified **Upcoming Activities** feed combining pending tasks, upcoming events, and incomplete milestones in chronological order with live filter counts.
  - Shareable **Festival Progress Reports** displaying **Completed**, **Pending**, and **Overdue** tasks, readiness badge, per-festival summary, and native plain-text **Share**.
- **Tasks, Deadlines, Tracking & Milestones**
  - Add/edit festival tasks with **Task Name**, **Description**, **Deadline Date** (`Today`, `Tomorrow`, `+3d`, `+7d`, `+14d`, `Push +1d` / `Push +7d`, or `YYYY-MM-DD`), assignee, festival selector, and priority.
  - Chronological **Date Order** sorting (with toggle to Priority), interactive **Total / Completed / Pending** tracking tiles, and per-task **`Completed` / `Pending` / `Overdue`** status badges.
  - Dedicated **Milestones** tracking with target dates, descriptions, and one-tap status cycling (**Not Started → In Progress → Completed**).
- **Interactive Monthly Calendar**
  - 7-column calendar displaying color-coded markers for **Festivals**, **Task Deadlines**, and **Milestones**, selected-day agenda with quick task creation/completion, and monthly overview list.
- **Traditional Games, Quiz & Celebration Ideas**
  - 8 traditional, native & cultural games (one-tap **+ Schedule**), interactive **8-question Festival Quiz** with live score & explanations, and 8 student-friendly **Celebration Ideas** (one-tap **+ Task**).
- **Notifications, Reminders & Application Settings**
  - Smart local alerts for overdue/upcoming tasks, milestones, and festivals + custom reminders with unread badge on the top-bar bell icon and Home alert banner.
  - Full **Settings** screen with **Dark Mode**, **Notification toggles**, **Privacy toggles** (*Show Name in Greetings*, *Mask Email on Profile Card*), local-only security info, **Clear Read Alert History**, **Reset Demo Data**, and safe **Log Out** confirmation.
- **Schedule, Budget & Stability**
  - Day-grouped event **Schedule** with search, day & category filters, and star toggle.
  - **Budget & Split Helper** with category breakdown bar, expense tracking, and interactive **Split per Student** calculator.
  - Root **ErrorBoundary** for clean recovery from unexpected runtime errors.

## Getting Started

```bash
npm install
npm start
```

- Press `a` for Android Emulator, `i` for iOS Simulator (macOS), or scan the QR code with **Expo Go**.
- *(On Windows PowerShell with script execution disabled, use `npm.cmd start`.)*

## Tech Stack

- React Native `0.88.2`
- Expo SDK `58` (`expo`, `expo-status-bar`, `@expo/vector-icons`)
- TypeScript `6.0.3` (`strict: true`, zero unused locals/params)
- `@react-native-async-storage/async-storage`
- `expo-crypto` & `expo-secure-store`
- `react-native-safe-area-context`

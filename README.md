# Planiva — Student Festival Planner

A simple, offline-first mobile app built with **React Native**, **Expo**, and **TypeScript** (no Flutter) to help students plan college and campus festivals.

## Features

- **Individual Festival Details Pages:** Tap any festival card on **Home** or **Dashboard** to open its dedicated full-screen details page featuring bespoke bundled cover images (`assets/festivals/`), full date ranges & countdowns, venue & team info, full descriptions, task/budget progress, scheduled events lineup, and heritage guide (History, Importance, Traditions, Celebration Details).
- **Festival Search:** Instant live search by **festival name**, **category** (*Cultural*, *Traditional*, *Native*, etc.), campus, or tagline across **Home**, **Dashboard**, and the **Festival Switcher** modal.
- **Festival Categories:** Organize campus fests and events across **Cultural**, **Traditional**, **Native**, **Music**, **Tech**, **Sports**, **Food**, and **Workshop**, with preloaded sample fests (*Aurora Fest*, *Harvest Utsav*, *Native Roots Day*, and *TechSprint Day*) and category filters on Home, Dashboard, and Schedule.
- **Festival Information & Heritage Guide:** View curated **History & Origins**, **Importance & Meaning**, **Key Traditions**, **Celebration Details** (timing, attire & decor, signature foods, activities), and fun facts for every festival category—right on Home and in the full interactive Guide modal from Home and Dashboard.
- **Festival Planning, Editing & Safe Deletion:** Create and edit **any** festival plan (directly from **Home**, **Dashboard**, **Festival Details**, or the switcher) with live cover artwork preview, name, category, venue, tagline, description, quick date/duration presets, `endDate >= startDate` validation, team size, budget, currency, starter tasks toggle, and save confirmation toasts. Delete unwanted plans from **Dashboard**, **Festival Details**, or the switcher with a clear cross-platform **confirmation dialog** showing exactly how many events, tasks, milestones, and expenses will be removed.
- **Application Settings:** Accessible from the **Profile** gear icon—live toggles for **Dark Mode**, **Notifications** (task, milestone, festival countdown & toast alerts), **Privacy** (show/hide greeting name, mask email on profile card, local-only encryption info), data controls (**Clear Read Alerts**, **Reset Demo Data**), and safe **Log Out** with confirmation dialog.
- **Personal Profile Page:** Full-screen editable profile accessible from the top-bar avatar—update **Full Name**, **Email Address**, **College/Department**, **Role/Club Position**, and **Bio** with validation, local persistence, personal stats, theme toggle, and sign-out.
- **Local Registration & Secure Login:** Email & password sign-up/sign-in with live password strength validation, per-user random salt + multi-round SHA-256 hashing (`expo-crypto`), `expo-secure-store` persistence on mobile (AsyncStorage fallback on web), failed-attempt cooldown lockout, account profile modal, and sign-out.
- **Branded Home Screen:** Features the **PLANIVA** logo banner, horizontal festival showcase carousel, active fest snapshot, quick actions (`+ Event`, `+ Task`, `+ Expense`), and filterable **Upcoming Events** preview.
- **Dashboard:** Dedicated **Dashboard** tab showing overall cross-festival task progress, 4-tile KPI summary, per-festival plan progress cards (tasks & budget bars with quick links), a unified **Upcoming Activities** feed, priority breakdown, scope switcher (*All Festivals* vs. active fest), and interactive task checkboxes.
- **Interactive Calendar:** Monthly calendar displaying color-coded markers for **festivals**, **task deadlines**, and **milestones**. Tap any date to view its agenda, complete tasks, cycle milestone status, open festival details, or browse all items in the month.
- **Upcoming Activities Feed:** Chronological feed combining **pending tasks** (with deadline dates, urgency badges, and one-tap completion), **upcoming events** (with dates, times & venues), and **incomplete milestones** (with target dates & status cycling) with live filter pills on both **Home** and **Dashboard**.
- **Schedule:** Day-grouped event timeline with search, day & category filters (*Music*, *Cultural*, *Tech*, *Sports*, *Food*, *Workshop*), star/favorite toggle, and add/edit/delete support.
- **Milestones & Status Tracking:** Create festival milestones with target dates, optional descriptions, and statuses (**Not Started**, **In Progress**, **Completed**). Displayed in chronological order on both **Dashboard** and **Festival Details**, with one-tap status cycling.
- **Notifications & Reminders:** Local offline reminder center (`buildSmartAlerts`) with a live unread badge on the top-bar bell icon, automatic alerts for **overdue/upcoming tasks, milestones, and festivals**, custom scheduled reminders, one-tap **Mark done / Mark all read**, and an upcoming reminder banner on **Home**.
- **Favorite Festivals:** Save any festival with the heart icon on **Home**, **Dashboard**, or **Festival Details**. Saved festivals are displayed separately in a dedicated **Saved Favorites** section on **Home** and in the **Favorites** modal accessible from the top bar.
- **Traditional Games, Quiz & Celebration Ideas:** Explore 8 traditional/native/cultural games (one-tap **+ Schedule**), play an interactive **8-question Festival Quiz** with live score & explanations, and browse student-friendly **Celebration Ideas** (one-tap **+ Task**).
- **Festival Progress Reports:** Generate live **All Festivals** or single-festival progress reports displaying readiness grade, completion %, **Completed Tasks**, **Pending Tasks**, **Overdue count**, milestone totals, per-festival breakdown, and one-tap **Share Progress Report** (plain-text summary via native share sheet).
- **Checklist (Tasks), Tracking & Deadlines:** Track **Total**, **Completed**, and **Pending** (with overdue alert count) via interactive stat cards and per-task status badges (**Completed**, **Pending**, **Overdue**). Add and edit tasks with **task names, descriptions, and deadline dates** (`Today`, `Tomorrow`, `+3d`, `+7d`, `+14d`, `Push +1d`/`+7d`, or `YYYY-MM-DD`) sorted in chronological date order across **Home**, **Dashboard**, and **Tasks**.
- **Budget & Split Helper:** Total spent vs. budget limit, visual spending breakdown bar by category, category filters, expense tracking, and an interactive **Split per Student** calculator.
- **Local Persistence & Dark Mode:** Automatically saves all data locally with `@react-native-async-storage/async-storage` and supports light/dark themes.

## Getting Started

```bash
cd planiva
npm start
```

Then press:
- `a` to open on Android Emulator
- `i` to open on iOS Simulator (macOS)
- `w` to open in Web browser
- Or scan the QR code using the **Expo Go** app on your phone.

## Tech Stack

- React Native `0.88.2`
- Expo SDK `58` (`expo`, `expo-status-bar`, `@expo/vector-icons`)
- TypeScript
- `@react-native-async-storage/async-storage`
- `expo-crypto` & `expo-secure-store`
- `react-native-safe-area-context`

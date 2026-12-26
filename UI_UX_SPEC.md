# SIRA (Perfect Day) — Complete UI/UX Specification

> Comprehensive design system and page-by-page UI/UX documentation covering every font, color token, component, button, icon, placement, and responsive behavior across the web app.

---

## 1. Design Language & Aesthetic

- **Theme Name:** *Lumina Velocity* / *Stealth Mode*
- **Core Aesthetic:** Pure pitch-black canvas (`#000000`) with layered dark surfaces (`#0A0A0A`, `#0E0E0E`, `#141414`), razor-thin translucent borders (`rgba(70,69,85,0.15–0.2)`), frosted glassmorphism (`backdrop-blur-xl/2xl`), subtle indigo/cyan/lavender ambient glows, and high-contrast crisp white typography.
- **Default Mode:** Dark mode (`class="dark"` on `<html>`) with instant CSS-override Light mode (`html.light`).
- **Motion:** `framer-motion` spring/ease transitions for page reveals, tab switches, mobile slide-over drawer, and micro-interactions (`active:scale-95`).
- **Scrollbars:** Globally hidden (`::-webkit-scrollbar { display: none }`, `scrollbar-width: none`).

---

## 2. Typography System

Loaded via `next/font/google` in `src/app/layout.tsx` and Google Fonts `<link>` for icons:

| Role | Font Family | CSS Variable / Class | Weights / Styles | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Headlines / Display / Labels** | `Plus Jakarta Sans` | `--font-plus-jakarta` / `font-headline` | 400–900 (normal) | Page titles, card headings, nav labels, uppercase tracking labels, buttons, KPI numbers |
| **Body / UI Text** | `Manrope` | `--font-manrope` / `font-body`, `font-label` | 400–700 (normal) | Paragraphs, descriptions, inputs, journal body text, list items |
| **Editorial Quotes** | `Playfair Display` | `--font-editorial` | 400, 500, 600 (normal & italic) | Journal `<blockquote>` quote blocks (`16px`, italic, `line-height: 1.65`) |
| **Icons** | `Material Symbols Outlined` | `.material-symbols-outlined` | `wght 300`, `FILL 0/1` | All UI icons (`FILL 1` used on active nav items, pinned items, filled stars/streaks) |

### Typography Scale Highlights
- **Landing Hero H1:** `text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95]`
- **Page H1:** `text-2xl sm:text-3xl font-bold tracking-tight`
- **Card Heading:** `text-lg font-bold tracking-tight`
- **Eyebrow / Section Label:** `text-[9px–11px] font-headline font-bold uppercase tracking-[0.18em–0.26em]`
- **Body Copy:** `text-sm sm:text-base leading-relaxed` (`16px` / `line-height: 1.85` in Journal editor)
- **Buttons:** `text-[10px–14px] font-bold uppercase tracking-widest`

---

## 3. Color Palette & Design Tokens

### 3.1 Core Surfaces & Backgrounds (Dark Mode)
| Token / Usage | Hex / RGBA | Where Used |
| :--- | :--- | :--- |
| Background / Lowest Surface | `#000000` | Page canvas, desktop `Sidebar`, `AppLayout` |
| Surface Dim | `#050505` | CTA gradient end, subtle backdrops |
| Drawer Surface | `#07070A` (95% opacity) | Mobile slide-over hamburger drawer |
| Surface Container Low | `#080808` / `#0A0A0A` | `.premium-card`, journal search input, settings cards |
| Surface Container | `#0E0E0E` | `.tonal-card`, `.input-premium`, history cards, 404 icon circle |
| Surface Container High | `#111111` / `#141414` | Nested panels, elevated buttons, secondary containers |
| Surface Container Highest | `#1A1A1A` | Hover states, modals, target controls |
| Glass Card Fill | `rgba(14, 14, 14, 0.7)` | `.glass-card` with `blur(40px)` |

### 3.2 Brand & Accent Colors
| Role | Hex | Usage |
| :--- | :--- | :--- |
| **Primary (Stealth Indigo)** | `#4F44E2` (`#3D34B3` dim) | Primary glows, active task/target accents, feature icon rings, focus rings |
| **Accent (Lavender Blush)** | `#C4C0FF` | Gradient highlights, active glow shadows, Journal quote bar, eyebrows, selected borders |
| **Secondary (Cyan Vibe)** | `#7CF6EC` (`#6CE8DE` dim) | Success states, streaks, "Good" rating, saved indicator dot, gradient end |
| **Tertiary (Rose Pink)** | `#FF9DD0` (`#EB7BB8` dim) | Signup ambient blob, "Grateful" journal mood |
| **Error / Destructive** | `#FF6E84` / Tailwind `red-400`, `red-500`, `rose-400` | Delete hover states, Sign Out hover, error banners, GlobalError icon |
| **Warning / Highlight** | `#FFB86C` / `amber-300` / `#EAB308` | Pinned journal entries, "Radiant" mood, milestones |
| **Primary CTA Fill** | `#E2E2E2` or `#FFFFFF` (text `#000000`) | High-contrast pill buttons ("Launch App", "Write", "Deploy Protocol", active sidebar item) |

### 3.3 Text & Border Colors
| Role | Hex / RGBA | Usage |
| :--- | :--- | :--- |
| Primary Text | `#FFFFFF` / `#E2E2E2` | Headings, active labels, body copy |
| Secondary Muted Text | `#8E8D99` / `#8A899D` / `#A0A0B0` | Descriptions, subtitles, reading time |
| Subtle / Disabled Text | `#464555` / `#6D6C7F` / `#5C5B6E` | Inactive icons, placeholders, micro-labels |
| Ghost Border | `rgba(70, 69, 85, 0.15–0.2)` | Default card/nav/input borders |
| Subtle White Border | `rgba(255, 255, 255, 0.06–0.15)` | Glass cards, pills, toolbar dividers |
| Selection Highlight | `var(--primary-dim)` / `#4F44E2/30` | Text selection background |

### 3.4 Gradients
- **Primary Gradient:** `linear-gradient(135deg, #4f44e2, #c4c0ff)`
- **Hero Text Gradient:** `from-[#C4C0FF] to-[#7cf6ec]`
- **Day Ratings:**
  - Perfect (100%): `linear-gradient(135deg, #ffd700, #ffa500)`
  - Great (≥80%): `linear-gradient(135deg, #00d68f, #00b887)`
  - Good (≥50%): `linear-gradient(135deg, #6c63ff, #4ecdc4)`
  - Okay (≥20%): `linear-gradient(135deg, #ff8a65, #ff6b6b)`
  - Rough (>0%): `linear-gradient(135deg, #a0a4b8, #8e92a4)`
- **Vanish Divider:** `linear-gradient(90deg, transparent 0%, rgba(70,69,85,0.4) 50%, transparent 100%)`

### 3.5 Journal Mood Palette
| Mood | Icon | Dot / Accent Color | Active Pill Style |
| :--- | :--- | :--- | :--- |
| Radiant | `wb_sunny` | `amber-300` | `border-amber-300/50 bg-amber-300/12 text-amber-200` |
| Focused | `center_focus_strong` | `#C4C0FF` | `border-[#c4c0ff]/50 bg-[#4f44e2]/20 text-[#e4e2ff]` |
| Calm | `spa` | `#7CF6EC` | `border-[#7cf6ec]/50 bg-[#7cf6ec]/12 text-[#d6fffa]` |
| Grateful | `favorite` | `#FF9DD0` | `border-[#ff9dd0]/50 bg-[#ff9dd0]/12 text-[#ffe1f0]` |
| Reflective | `nights_stay` | `sky-300` | `border-sky-300/50 bg-sky-300/12 text-sky-100` |
| Drained | `cloud` | `zinc-400` | `border-zinc-400/40 bg-zinc-400/12 text-zinc-200` |

### 3.6 Light Mode Overrides (`html.light`)
Triggered via Settings → Theme toggle (`src/app/globals.css`):
- `--background` → `#f4f4f6`, `--surface` → `#ffffff`, `--on-surface` → `#111111`, `--on-surface-variant` → `#666666`.
- `.bg-black` → `#f4f4f6`, dark cards (`#0A0A0A`, `#0E0E0E`, `#1A1A1A`) → `#ffffff` with soft drop shadow `0 4px 20px rgba(0,0,0,0.03)`.
- `.text-white` → `#111111`, `.text-[#E2E2E2]` → `#333333`, `.text-[#464555]` → `#888888`.
- `.journal-editor` text → `#1f1f29`; quote blocks → `#2b2458` text on `rgba(79,68,226,0.06)` with `#4F44E2/55` left bar.

---

## 4. Radii, Shadows, Elevation & Reusable Classes

| Class | Styling Summary |
| :--- | :--- |
| `.glass-card` | `rgba(14,14,14,0.7)`, `backdrop-filter: blur(40px)`, `1px solid rgba(70,69,85,0.2)`, `border-radius: 24px`, lavender border glow on hover |
| `.premium-card` | `#0a0a0a`, `1px solid rgba(70,69,85,0.15)`, `border-radius: 24px`, lifts `-2px` on hover |
| `.tonal-card` | `#0e0e0e`, `1px solid rgba(70,69,85,0.15)`, `border-radius: 20px`, `#161616` on hover |
| `.btn-primary` | Full pill (`9999px`), `#4F44E2` fill, white bold text, lavender glow, scales `1.03` hover / `0.97` active |
| `.btn-glass` | Full pill, `rgba(39,42,70,0.5)` blurred background, `1px solid rgba(69,70,91,0.2)` |
| `.input-premium` | `#0E0E0E` fill, `1px solid rgba(70,69,85,0.3)`, focuses to `#111111` + `#E2E2E2` border |
| `.text-glow` | `0 0 15px rgba(196, 192, 255, 0.5)` |
| `.animate-fade-in` | `opacity: 0 → 1` (`0.2s ease-out`) |
| `.animate-fade-in-up` | `opacity: 0, translateY(16px) → opacity: 1, translateY(0)` (`0.5s ease`) |
| `.animate-pulse-glow` | Soft pulsing lavender shadow (`3s infinite`) |

---

## 5. Global Navigation Shell

### 5.1 Desktop Sidebar (`src/components/layout/Sidebar.tsx`)
- **Visibility:** Desktop only (`hidden md:flex`)
- **Size / Placement:** Fixed sticky left rail, `w-64 h-screen sticky top-0 px-6 py-10 bg-black border-r border-[#464555]/15`
- **Contents (top → bottom):**
  1. **Logo:** `/logo.svg` (`w-10 h-10`, soft white drop-shadow)
  2. **Profile Summary:** Circular avatar (`h-10 w-10`) + displayName (uppercase bold white) + email (`text-[9px] text-[#464555]`)
  3. **Nav Links** (active = white fill `#FFFFFF`, black text, `shadow-[0_0_20px_rgba(255,255,255,0.15)]`, filled icon; inactive = `#464555`, hover `#E2E2E2` + `bg-white/5`):
     - `Focus` → `/today` (`home`)
     - `Journey` → `/history` (`explore`)
     - `Stats` → `/analytics` (`bar_chart`)
     - `Habits` → `/habits` (`event_repeat`)
     - `Targets` → `/targets` (`flag`)
     - `Journal` → `/journal` (`menu_book`)
     - `Profile` → `/settings` (`person`)
  4. **Sign Out Button** (bottom, separated by `.vanish-divider`): `logout` icon, turns `text-red-400` on hover.

### 5.2 Top App Bar & Mobile Hamburger Drawer (`src/components/layout/TopAppBar.tsx`)
- **Placement:** Fixed top bar (`h-14 sm:h-16 bg-black/80 backdrop-blur-xl border-b border-[#464555]/15 z-50`). On desktop shifted right for Sidebar (`md:left-60 md:w-[calc(100%-15rem)]`).
- **Left Side:** Back button (`arrow_back`) when `variant="title"`, or page title text. Centered `/logo.svg` on mobile when `variant="brand"`.
- **Right Side:** Optional search icon + **Mobile Hamburger Menu Button** (`md:hidden`, `h-9 w-9 rounded-xl border border-white/10 bg-white/[0.04]`, `menu` icon).
- **Slide-Over Drawer** (opens from right, `w-[82vw] max-w-[320px] bg-[#07070a]/95 backdrop-blur-2xl`, spring animation):
  - Ambient indigo top-right glow blur.
  - Brand header + Close button (`close`).
  - User Profile card (avatar + name + email).
  - **Workspace** cards (with icon container, label, subtitle, chevron): `Stats`, `Habits`, `Targets`, `Profile`. Active card renders white fill / black text.
  - **Quick Access** 3-column pill grid: `Home`, `History`, `Journal`.
  - **Sign Out** button pinned at bottom (hover turns red).
  - Closes on backdrop click, `Escape` key, or navigation; locks body scroll while open.

### 5.3 Mobile Bottom Navigation (`src/components/layout/BottomNav.tsx`)
- **Visibility:** Mobile only (`md:hidden`)
- **Placement:** Fixed bottom dock (`bg-black/80 backdrop-blur-xl border-t border-white/[0.08] pb-safe`)
- **Exactly 3 Tabs** (equal flex width, `max-w-sm mx-auto`):
  1. **Home** → `/today` (`home`)
  2. **History** → `/history` (`history`)
  3. **Journal** → `/journal` (`menu_book`)
- **Active State:** Frosted pill background (`bg-white/[0.09]`), white icon & text, lavender glow (`shadow-[0_0_20px_rgba(196,192,255,0.16)]`), `FILL 1` icon.

---

## 6. Page-by-Page UI/UX Breakdown

### 6.1 Landing Page — `/` (`src/components/LandingPageContent.tsx`)
- **Canvas:** Pure `#000000` with pulsing indigo (`#4F44E2/10`) and cyan (`#7cf6ec/5`) ambient glow blobs.
- **Top Navbar:** Fixed `h-16 bg-black/70 backdrop-blur-2xl` — Left: `/logo.svg` (`32×32`), Right: **`Launch App`** pill button (`bg-[#E2E2E2] text-black`).
- **Hero Section (centered):**
  - Eyebrow badge: `"Your Day, Perfected"` (`border-[#4F44E2]/30 bg-[#4F44E2]/10 text-[#C4C0FF]`).
  - Massive H1: `"Build Unstoppable Daily Routines"` with `"Unstoppable"` in `#C4C0FF → #7CF6EC` gradient glow.
  - Subtitle in `#8E8D99`.
  - **CTAs:** **`Get Started — Free`** (white pill, glow on hover) + **`See Features`** (dark outlined glass pill).
  - **Stats Strip** (frosted glass card): `100% Free Forever`, `Offline First`, `< 1s Load Time`.
- **Features Grid (`#features`):** 3-column desktop / 2-column tablet / 1-column mobile cards (`#0A0A0A/80` glass) with `#4F44E2/10` icon boxes (`task_alt`, `event_repeat`, `bar_chart`, `local_fire_department`, `star`, `sync`).
- **Bottom CTA Card:** Rounded-3xl dark gradient card with indigo/cyan glows + **`Launch SIRA`** white pill button.

### 6.2 Login Page — `/login` (`src/app/login/page.tsx`)
- **Layout:** Centered single `.glass-card` (`max-w-md p-6 sm:p-10`) under minimal centered-logo top bar.
- **Visuals:** White circular badge (`w-14 h-14`) containing black `lock` icon + `"SYSTEM ACCESS"` heading.
- **Controls:**
  - **`Authorize with Google`** — Full-width `#E2E2E2` button, black text, Google SVG logo, loading spinner state (`"Authorizing..."`).
  - `"IDENTITY HUB"` vanish-divider.
  - **`Email authentication`** — Full-width disabled ghost button (`mail` icon, `opacity-50`).
  - Error banner (when auth fails): `border-red-500/20 bg-red-500/10 text-red-500`.
  - Footer link: `"Request Access"` → `/signup`.

### 6.3 Signup Page — `/signup` (`src/app/signup/page.tsx`)
- **Layout:** Mirrors `/login` with subtle tertiary rose (`#FF9DD0/10`) and primary indigo (`#4F44E2/5`) corner blurs.
- **Visuals:** White circular badge with filled black `star` icon + `"REQUEST ACCESS"` heading.
- **Controls:** **`Join via Google`** primary light button, disabled **`Email authentication`** button, `"Access System"` link → `/login`, copyright footer.

### 6.4 Home / Focus Page — `/today` (`src/app/(app)/today/page.tsx`)
- **Purpose:** Primary daily execution dashboard.
- **Header:** Greeting (`Good Morning/Afternoon/Evening, {firstName}`), live date, streak badge (`local_fire_department`), day rating indicator (`{ratingInfo.label}`), and daily completion progress.
- **Color Palette:** `#000000` canvas, `#0A0A0A`/`#111115`/`#141414` cards, accents `#4F44E2`, `#C4C0FF`, `#7CF6EC`, priority colors (`#ef4444` critical, `#f97316` high, `#eab308` medium, `#3b82f6` low).
- **Buttons & Placement:**
  1. **`Add Task`** (top/action bar, full-width mobile / pill desktop): `rounded-full border border-[#4F44E2]/45` indigo-tinted button (`add` icon). Opens `AddTaskModal`.
  2. **Task Completion Checkbox** (left of each task row): Circular `h-5/6 w-5/6` button (`done` icon when checked).
  3. **Drag Handle** (`drag_indicator`): Reorder tasks.
  4. **Edit Task** (right of task row): Icon button (`edit`), hover `#4F44E2` tint.
  5. **Delete Task** (far right of task row): Icon button (`delete`), hover `red-400` tint with confirmation prompt.

### 6.5 History / Journey Page — `/history` (`src/app/(app)/history/page.tsx`)
- **Purpose:** Browse past daily records, ratings, completed tasks, and focus time.
- **Color Palette:** `#0E0E0E` / `#161616` cards, `#464555` subtle borders, `#4F44E2` active accents, `#8E8D99` metadata, `#E2E2E2` headings.
- **Buttons & Placement:**
  1. **Month Selector Pills** (top filter strip): Horizontal rounded-full pills switching `selectedMonth` / `selectedYear`.
  2. **Year/Month Dropdown or Active Indicator**: Highlighted pill with `check` icon.
- **Content Cards:** Chronological list of day cards showing date, rating badge, completion percentage bar, focus timer icon (`timer`), and expandable chevron (`arrow_forward_ios`).

### 6.6 Analytics / Stats Page — `/analytics` (`src/app/(app)/analytics/page.tsx`)
- **Purpose:** Visual performance insights, weekly charts, monthly heatmap, category allocation, and day rating breakdowns.
- **Color Palette:** `#0E0E0E`, `#111111`, `#151515`, `#1A1A1A`, `#2A2A2A` surfaces; accents `#4F44E2`, `#C4C0FF`, `#7CF6EC`, `#FFB86C`.
- **Sections:** Insights KPI row (`local_fire_department`, `star`, `task_alt`, `trending_up`), Weekly Completion chart, Monthly Calendar Heatmap, Weekly Report Summary, Category Allocation bars, Day Ratings (Last 30 Days).
- **Buttons & Placement:**
  1. **`Share Success`** (top-right header): `rounded-full border border-[#C4C0FF]/20 bg-[#C4C0FF]/10 text-[10px]` (`share` icon).
  2. **Previous / Next Month** (calendar header left/right): Icon buttons (`chevron_left`, `chevron_right`).
  3. **Close Day Modal** (top-right of selected day record modal): Circular dark button (`close` icon).

### 6.7 Habits Page — `/habits` (`src/app/(app)/habits/page.tsx`)
- **Purpose:** Manage recurring habits (daily, weekdays, weekends, mon-sat, alternate days), pause/resume, edit, or stop habits.
- **Color Palette:** `#0A0A0A`, `#111111`, `#2A2A2A` surfaces; `#4F44E2` accent; `#6E6D7A` muted; `#F4F4F5` light text.
- **Buttons & Placement (per habit card, right side):**
  1. **Pause / Active Toggle Switch:** Pill toggle (`h-6 w-11`).
  2. **Edit Habit:** Icon button (`edit`), hover `#4F44E2` tint. Opens `AddTaskModal`.
  3. **Delete / Stop Habit:** Icon button (`delete`), hover `red-400` tint with confirmation.

### 6.8 Targets Page — `/targets` (`src/app/(app)/targets/page.tsx`)
- **Purpose:** Long-term multi-day learning/goal protocols with daily steps, streaks, velocity metrics, TrackIT linking, and day notes.
- **Color Palette:** `#050505`–`#1A1A1A` dark surfaces (plus `#0A1A1A` completed tint); accents `#4F44E2`, `#C4C0FF`, `#7CF6EC`.
- **Buttons & Placement:**
  1. **Target Selector Pills** (top horizontal bar): Switch active target.
  2. **`+ New Target`** (dashed pill at end of selector bar & mobile list): Opens creation modal.
  3. **`Initialize Protocol`** (empty state CTA): `.btn-primary` indigo pill.
  4. **Complete Today's Step** (hero active step card): Primary toggle button with check/bolt icon.
  5. **Timeline Step Complete** (each row in timeline): Circular dark button (`done_all`).
  6. **Save Note / Cancel** (inline step note editor): Ghost cancel + indigo-tinted **`Save Note`**.
  7. **Remove Target** (card action): Outlined pill (`bg-[#1A1A1A] border-[#464555]/30`).
  8. **TrackIT Project/Topic Chips** (inside creation modal): Toggleable link chips.
  9. **`Deploy Protocol`** (creation modal footer): Full-width white button, black bold uppercase text.

### 6.9 Journal Page — `/journal` (`src/app/(app)/journal/page.tsx`)
- **Purpose:** Private, distraction-free daily reflection sanctuary with auto-save to Firestore (`users/{uid}/journals`), offline `localStorage` persistence, mood tracking, streaks, and Markdown export.
- **Layout:**
  - **Desktop:** Split-pane grid (`lg:grid-cols-[340px_1fr] xl:grid-cols-[370px_1fr]`). Collapses to single centered column (`max-w-4xl`) in Focus/Zen mode.
  - **Mobile:** List-first archive view switching cleanly to full-screen editor (`mobileView: "list" | "editor"`).
- **Ambient Aura:** Fixed full-screen radial gradient that subtly shifts color based on the active entry's mood.
- **Left Rail (Archive):**
  - Header card (`.glass-card`): Eyebrow `"Private Sanctuary"`, `"Journal"` H1, **`Write`** white pill button (`edit_square` icon), and 3-column metrics strip (`Entries`, `Streak`, `Words`).
  - Search bar (`#0a0a0a`, `search` icon + clear `close` button).
  - Horizontal Mood Filter Chips (`All`, `Radiant`, `Focused`, `Calm`, `Grateful`, `Reflective`, `Drained`).
  - Optional `"Today's Prompt"` dashed indigo card (shown when no entry exists for today).
  - Entry cards: Date pill (`MMM` / `DD`), title, pin icon (`push_pin`), mood color dot, 2-line snippet, word count, `#tag` preview.
- **Right Pane (Writing Sanctuary):**
  - **Toolbar:** Back button (mobile), Date picker (`calendar_today`), live auto-save dot/status (`Saved just now` / `Saving...` / `Unsaved changes` / `Save failed`), Pin (`push_pin`), Export `.md` (`download`), Focus/Zen mode (`open_in_full`/`close_fullscreen`, desktop), two-click Delete (`delete` → `Confirm`).
  - **Header:** Full long date eyebrow, borderless large title input (`text-2xl sm:text-4xl font-headline`), 6 mood selector pills, Reflection Prompt banner with **`Insert`** and **Shuffle** (`refresh`) buttons.
  - **Quick Insert Bar:** `Bullet` (`• `), `Quote` (real **italic Playfair Display `16px` `<blockquote>`** with lavender left bar & subtle bg), `Time` (`[HH:MM] `), `Gratitude` (3-bullet template), `Divider` (`<hr />`).
  - **Editor:** `JournalEditor` (`contentEditable`, safe DOM hydration, `Enter` exits quote cleanly, `Backspace` reverts empty quote, plain-text paste, `16px` body & quote size).
  - **Tags Row:** Removable `#tag` pills, **`+ Add tag`** dashed pill (inline input), quick suggested tag buttons.
  - **Footer Status Bar:** Live word count, character count (desktop), estimated reading time, `⌘/Ctrl + S to save` hint.

### 6.10 Settings & Profile Page — `/settings` (`src/app/(app)/settings/page.tsx`)
- **Purpose:** Account profile, avatar picker, theme toggle, notifications, priority weighting, haptics, data export/protocols, TrackIT Google account linking, and Sign Out.
- **Color Palette:** `#000000`, `#08080A`, `#0C0C0E`, `#141416`, subtle section icon tinted dark backgrounds; `#4F44E2`, `#C4C0FF`, `#E2E2E2`, `#8E8D99`.
- **Buttons & Placement (grouped card sections):**
  - **Account Profile:** **`Sign Out Securely`** full-width dark bordered button (`logout`).
  - **Digital Identity:** Expandable **Avatar Selector** accordion (`avatar1–5.webp`).
  - **System Preferences:**
    - **Theme Toggle** (Dark / Light mode)
    - **Push Delivery** toggle (`notifications`)
    - **Send Test Push** (`send`)
    - **Task Weighting / Priority Mode** toggle + **`i` info modal button** (`info`)
    - **Tactical Haptics** toggle (`vibration`)
  - **Target Completion:** Quick links into active targets & `/targets`.
  - **Core System:**
    - **Extract Archives** (export local data, `download`)
    - **Data Protocols** modal button (`security` / `policy`)
  - **TrackIT Integration:** **`Link Google Account`** (indigo tinted), **`Use Different Google Account`**, and **`Unlink Account`** (red tinted).
  - **Info Modals:** Full-width dismiss buttons for Priority Info and Data Protocols.

### 6.11 Utility Pages
- **Global Error (`src/app/error.tsx`):** Centered circular red icon (`error`), `"Something Went Wrong"`, `#E2E2E2` pill **`Try Again`** button.
- **404 Not Found (`src/app/not-found.tsx`):** Centered `#0E0E0E` circular icon (`explore_off`), large `404`, `"Route Not Found"`, `#E2E2E2` pill **`Return Home`** link.

---

## 7. Responsive Breakpoints Summary

| Breakpoint | Shell Layout | Notes |
| :--- | :--- | :--- |
| **Mobile (`< 768px`)** | TopAppBar (with **top-right hamburger drawer**) + BottomNav (**3 tabs: Home, History, Journal**) | Extra bottom padding (`pb-24` / `pb-16`) so content clears the bottom dock; Journal switches between list and full-screen editor |
| **Desktop (`≥ 768px`, `md:`)** | Sticky left `Sidebar` (`w-64`, all 7 tabs) + TopAppBar | Hamburger button and BottomNav are hidden; Journal displays side-by-side split-pane layout at `lg:` (`≥ 1024px`) |

---

*Generated directly from the codebase in `/home/veer-pal-singh/projects/Perfect-day`.*

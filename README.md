# 🧠 FlowSticky: Cross-Platform Virtual Sticky Notes & ADHD Flow Tracker (v2)

**FlowSticky** is an ecosystem built for deep work and collaborative focus. It combines a high-performance **Windows 11 Native Client** (Tauri v2 + Rust) featuring Mica transparency and ADHD flow enforcement with a universal **Web Dashboard PWA** (Next.js 14) that can be opened on any device (phone, laptop, tablet), backed by **Supabase PostgreSQL** and **Microsoft 365 Copilot**.

---

## 📑 Table of Contents
1. [What is FlowSticky?](#-what-is-flowsticky)
2. [Architecture Overview](#-architecture-overview)
3. [System Prerequisites](#-system-prerequisites)
4. [Step-by-Step Installation & Setup](#-step-by-step-installation--setup)
   - [Step 1: Clone Repository](#step-1-clone-repository)
   - [Step 2: Database & Backend Setup (Supabase)](#step-2-database--backend-setup-supabase)
   - [Step 3: Web Dashboard Setup (Next.js PWA)](#step-3-web-dashboard-setup-nextjs-pwa)
   - [Step 4: Windows 11 Desktop Client Setup (Tauri v2)](#step-4-windows-11-desktop-client-setup-tauri-v2)
   - [Step 5: Microsoft 365 Copilot Setup](#step-5-microsoft-365-copilot-setup)
5. [How to Run Everything Locally](#-how-to-run-everything-locally)
6. [Key Features & Usage Guide](#-key-features--usage-guide)
7. [Conflict Resolution & Offline Mirror](#-conflict-resolution--offline-mirror)
8. [Troubleshooting & FAQ](#-troubleshooting--faq)

---

## 💡 What is FlowSticky?

- **Universal Web Dashboard (PWA)**: Accessible from macOS, iOS, Android, Linux, or Windows. Use it to manage shared workspaces, generate invite codes, monitor team members' focus state, and trigger remote focus locks.
- **Windows 11 Native Client**: Floating, always-on-top sticky note overlay with native Windows 11 Mica/Acrylic translucency. Includes event-driven distraction blocking (`SetWinEventHook`) and offline SQLite caching.
- **Real-Time Cloud Hub (Supabase)**: Realtime PostgreSQL database with Row-Level Security (RLS) scoping data to shared workspaces. Automated reminder evaluation via `pg_cron`.
- **Microsoft 365 & Copilot**: OpenAPI plugin and Declarative Agent integration allowing users to query and create workspace notes directly from Copilot or Teams.

---

## 🏛️ Architecture Overview

```
flowsticky/
├── apps/
│   ├── desktop/                 # Windows 11 Native Client (Tauri v2 + Rust + React)
│   │   ├── src/                 # Draggable floating note overlay & tabs UI
│   │   └── src-tauri/           # Mica vibrancy, SetWinEventHook, SQLite engine
│   └── web/                     # Universal Web Dashboard (Next.js 14 + Tailwind CSS)
│       └── src/app/             # Real-time note canvas, ADHD flow monitor, sharing
├── copilot/                     # Microsoft 365 Copilot Declarative Plugin
│   ├── declarativeAgent.json    # Agent manifest & instructions
│   └── openapi.json             # Workspace-scoped OpenAPI specification
├── packages/
│   └── types/                   # Shared TypeScript definitions & Database schema
├── supabase/
│   ├── functions/
│   │   ├── copilot-notes/       # Workspace-scoped Copilot Edge Function
│   │   └── fire-reminder/       # pg_cron automated reminder dispatcher
│   └── migrations/
│       └── 20260901_init_schema.sql # Complete PostgreSQL schema, RLS & triggers
└── README.md
```

---

## 📦 System Prerequisites

Ensure you have the following installed on your development machine:

1. **Node.js**: `v18.18+` or `v20+` ([Download Node.js](https://nodejs.org/))
2. **npm** or **pnpm** / **yarn**
3. **Rust & Cargo** (required for the desktop client):
   ```bash
   # macOS / Linux / WSL:
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

   # Windows:
   # Download and run rustup-init.exe from https://rustup.rs/
   ```
4. **C++ Build Tools** (for Windows Tauri development):
   - Install **Visual Studio 2022** with the **"Desktop development with C++"** workload.
5. **Supabase Account**: A free project on [Supabase.com](https://supabase.com) (or a local Supabase CLI installation).

---

## 🛠️ Step-by-Step Installation & Setup

### Step 1: Clone Repository

```bash
git clone https://github.com/Faizkhan-3005/miniature-system.git
cd miniature-system
```

---

### Step 2: Database & Backend Setup (Supabase)

1. Log into your [Supabase Dashboard](https://supabase.com/dashboard) and create a new project.
2. In the left navigation, open **SQL Editor**.
3. Open the file [`supabase/migrations/20260901_init_schema.sql`](./supabase/migrations/20260901_init_schema.sql) in this repo, copy its entire contents, paste it into the Supabase SQL Editor, and click **Run**.
   - This creates the tables: `workspaces`, `workspace_members`, `sticky_notes`, `work_flow`, `reminders`.
   - Sets up Row-Level Security (RLS) and triggers for ownership assignment & Last-Write-Wins (LWW) tracking.
4. **Deploy Edge Functions**:
   If using the Supabase CLI:
   ```bash
   # Login to Supabase CLI
   npx supabase login

   # Link your project (replace <project-ref> with your actual project reference id)
   npx supabase link --project-ref <project-ref>

   # Deploy the reminder and copilot functions
   npx supabase functions deploy fire-reminder
   npx supabase functions deploy copilot-notes
   ```
5. In Supabase Dashboard, navigate to **Project Settings > API** and copy:
   - **Project URL** (`https://<project-ref>.supabase.co`)
   - **anon / public key**

---

### Step 3: Web Dashboard Setup (Next.js PWA)

1. Open a terminal and navigate to `apps/web`:
   ```bash
   cd apps/web
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` configuration file:
   ```bash
   touch .env.local
   ```
   Add your Supabase credentials to `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   ```

---

### Step 4: Windows 11 Desktop Client Setup (Tauri v2)

1. Open a terminal and navigate to `apps/desktop`:
   ```bash
   cd apps/desktop
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. *(Optional)* Configure desktop client environment variables in `apps/desktop/.env`:
   ```env
   VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   ```

---

### Step 5: Microsoft 365 Copilot Setup

1. Open [`copilot/openapi.json`](./copilot/openapi.json) and replace `https://<project-ref>.functions.supabase.co` with your deployed Supabase Edge Function URL.
2. Go to **Microsoft 365 Copilot Studio** or **Teams Developer Portal**.
3. Create a new custom Declarative Agent and upload [`copilot/declarativeAgent.json`](./copilot/declarativeAgent.json) and [`copilot/openapi.json`](./copilot/openapi.json).

---

## ⚡ How to Run Everything Locally

### 1. Running the Universal Web Dashboard
From the root directory:
```bash
cd apps/web
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Running the Windows 11 Native Client
From the root directory:
```bash
cd apps/desktop
npm run tauri dev
```
This will compile the Rust backend, bind to WebView2, apply Windows 11 Mica vibrancy, and launch the floating sticky note overlay.

---

## 🌟 Key Features & Usage Guide

### 1. Workspace Sharing (Host + Member Model)
- **Host**: Creates the workspace and holds administrative controls.
- **Generate Invite**: Click **"Invite Code"** or **"Share"** in the Web Dashboard to copy a direct join link (e.g. `https://flowsticky.app/join/FLOW88X`).
- **Join from Any Device**: Members can open the link in any mobile or desktop browser to collaborate in real-time.

### 2. ADHD Flow State & Soft Lock
- **Soft Lock Mode (Default)**: Uses Windows 11 `SetWinEventHook` to detect foreground window switches. When a distracting app is focused during an active session, it is gently minimized and nudged.
- **Remote Lock Triggering**: A host or collaborator can remotely trigger or release a focus session from the Web Dashboard.

### 3. Real-Time Sticky Note Canvas
- Color-coded notes (Yellow, Emerald, Sky Blue, Purple, Pink, Orange).
- Pinned notes automatically stay at the top.
- Real-time updates pushed across all web and desktop clients simultaneously.

### 4. Scheduled Reminders & Focus Assist
- Automated cron jobs evaluate due reminders every minute.
- Dispatched to Windows 11 Notification Center with actionable Snooze/Dismiss options.
- Detects Windows 11 Focus Assist state to prevent unwanted interruption.

---

## 🔄 Conflict Resolution & Offline Mirror

- **Offline Mode**: When internet connectivity drops, notes are saved to a local SQLite database (`flowsticky_local.db`) and flagged as `is_pending_sync`.
- **Last-Write-Wins (LWW)**: When reconnecting, the synchronizer reconciles changes using PostgreSQL server timestamps (`updated_at`).
- **Audit Attribution**: Notes store `updated_by` to display clear indicators of who made the most recent edit.
- **Conflict Feedback**: If a remote edit overwrites a local change, a non-blocking toast alerts the user.

---

## ❓ Troubleshooting & FAQ

**Q: Why doesn't the Mica effect show on Windows 10?**
> *Mica material is exclusive to Windows 11 (Build 22000+). On Windows 10, the client falls back to Acrylic blur.*

**Q: How do I test the offline mode without disconnecting my network?**
> *In the Windows 11 client title bar, click the Wi-Fi icon to simulate offline queueing, edit your notes, and click again to reconcile.*

**Q: Do I need elevated administrator privileges for the desktop app?**
> *No. The default **Soft Lock Mode** uses non-elevated event hooks (`SetWinEventHook`). Elevation is only required if you choose to enable the optional Strict Mode service.*

---

## 📄 License
MIT License. Built for seamless ADHD workflows and cross-platform collaboration.

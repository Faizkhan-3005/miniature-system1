# 🧠 FlowSticky: Cross-Platform Virtual Sticky Notes & ADHD Flow Tracker (v2)

FlowSticky is a cross-device virtual sticky note and ADHD workflow system. It pairs an ultra-lightweight **Windows 11 Native Client** (Tauri v2 + Rust + Mica vibrancy) with a cross-platform **Universal Web Dashboard** (Next.js PWA) and a real-time collaborative cloud backend (Supabase / PostgreSQL) with **Microsoft 365 Copilot** integration.

---

## 🏗️ Architecture & Project Structure

```
.
├── apps/
│   ├── desktop/                 # Windows 11 Native Client (Tauri v2 + Rust + React)
│   │   ├── src/                 # Floating draggable overlay note widget
│   │   └── src-tauri/           # Mica vibrancy, SetWinEventHook foreground tracker
│   └── web/                     # Universal Web Dashboard (Next.js 14 + Tailwind CSS)
│       └── src/app/             # Multi-tab canvas, ADHD flow monitor, sharing panel
├── copilot/                     # Microsoft 365 Copilot Plugin
│   ├── declarativeAgent.json    # Copilot Declarative Agent Manifest
│   └── openapi.json             # Scoped OpenAPI schema specification
├── packages/
│   └── types/                   # Shared TypeScript definitions & Database schema types
├── supabase/
│   ├── functions/
│   │   ├── copilot-notes/       # Workspace-scoped Copilot Edge Function
│   │   └── fire-reminder/       # pg_cron automated reminder dispatcher
│   └── migrations/
│       └── 20260901_init_schema.sql # PostgreSQL schema, RLS policies & triggers
└── README.md
```

---

## 🚀 Complete Step-by-Step Setup Guide

Follow these steps to set up and run the entire system locally:

### 1. Prerequisites
- **Node.js**: v18.17+ or v20+
- **Rust toolchain** (for desktop client): `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh`
- **Windows 11** (for native Mica & WinEvent foreground features)
- **Supabase CLI** or a free [Supabase](https://supabase.com) project

---

### 2. Database & Backend Setup (Supabase)

1. Create a project on [Supabase](https://supabase.com).
2. Apply the PostgreSQL database migration located at [`supabase/migrations/20260901_init_schema.sql`](./supabase/migrations/20260901_init_schema.sql):
   - You can copy/paste it into the **Supabase SQL Editor**, or apply it via the CLI:
     ```bash
     npx supabase db push
     ```
3. Deploy the Edge Functions:
   ```bash
   npx supabase functions deploy fire-reminder
   npx supabase functions deploy copilot-notes
   ```
4. Configure scheduled reminders by running the `pg_cron` snippet at the bottom of the migration in the SQL Editor.

---

### 3. Universal Web Dashboard Setup (`apps/web`)

1. Navigate to the web directory:
   ```bash
   cd apps/web
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser (or install as PWA on mobile/tablet).

---

### 4. Windows 11 Native Client Setup (`apps/desktop`)

1. Navigate to the desktop client directory:
   ```bash
   cd apps/desktop
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Run the desktop app in development mode:
   ```bash
   npm run tauri dev
   ```
4. **Features in Windows 11 Client:**
   - **Mica / Acrylic Visuals**: Frosted, borderless floating window.
   - **ADHD Soft Lock**: Uses `SetWinEventHook` (`EVENT_SYSTEM_FOREGROUND`) to minimize distracting non-whitelisted apps and trigger focus nudges.
   - **Always-on-Top Floating Pin**: Fast sticky note access during work.

---

### 5. Microsoft 365 Copilot Integration (`copilot/`)

1. Open [Microsoft 365 Copilot Studio / Developer Portal](https://copilot.cloud.microsoft/).
2. Upload the Declarative Agent manifest [`copilot/declarativeAgent.json`](./copilot/declarativeAgent.json) and [`copilot/openapi.json`](./copilot/openapi.json).
3. Set the target server URL in `openapi.json` to point to your deployed `copilot-notes` Edge Function.
4. Interact with your sticky notes and focus sessions directly inside Microsoft 365 / Teams.

---

## 🔒 Security & Data Isolation
- **Row-Level Security (RLS)**: Enforced via `is_workspace_member(ws_id)` so members only have access to their shared spaces.
- **Service-Role Safety**: Copilot endpoints strictly require and validate `workspace_id` server-side in Edge Functions to prevent data leakage.
- **Conflict Resolution**: Server timestamp-based Last-Write-Wins (LWW) with `updated_by` attribution.

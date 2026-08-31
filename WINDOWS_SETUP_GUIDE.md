# 💻 FlowSticky: Windows 11 Laptop Setup & User Tutorial

Welcome to **FlowSticky**! This guide will walk you through downloading, installing, and running the **FlowSticky Windows 11 Native Client** and **Web Dashboard** on your Windows laptop.

---

## 🎯 What is FlowSticky?

FlowSticky is designed to help you stay in a distraction-free flow state while working:
- **Floating Sticky Notes**: Always-on-top, frosted glass (Mica) sticky notes on your Windows desktop.
- **ADHD Soft Focus Lock**: Gently minimizes distracting apps when you are in a focus session.
- **Cross-Device Shared Workspace**: Connect with a teammate/host or use the Web Dashboard on your phone, tablet, or browser.
- **Offline Mirror**: Continue writing notes even when Wi-Fi is disconnected; everything syncs automatically when you reconnect.

---

## 🛠️ Step 1: One-Time Windows Laptop Prerequisites

Before running FlowSticky, make sure your Windows 11 laptop has the necessary tools installed.

### 1. Install Node.js (JavaScript Runtime)
1. Download **Node.js LTS (v20+)** from: [https://nodejs.org/](https://nodejs.org/)
2. Run the downloaded installer (`.msi`).
3. Follow the installation wizard and make sure **"Automatically install the necessary tools"** is checked if prompted.

### 2. Install Rust & C++ Build Tools (for Windows 11 Native Client)
1. Download **rustup-init.exe** from: [https://rustup.rs/](https://rustup.rs/)
2. Run `rustup-init.exe` in your Windows terminal and choose default option **1** (`Proceed with installation`).
3. If you don't already have Visual Studio C++ build tools, download and install **Visual Studio 2022 Community** with the **"Desktop development with C++"** workload selected from [Visual Studio Downloads](https://visualstudio.microsoft.com/downloads/).

### 3. Install Git for Windows
1. Download **Git for Windows** from: [https://git-scm.com/download/win](https://git-scm.com/download/win)
2. Follow default setup options.

---

## 📥 Step 2: Download the Project

Open **PowerShell** or **Command Prompt** (press `Win + R`, type `powershell`, and press Enter), then run:

```powershell
# 1. Clone the repository to your local drive
git clone https://github.com/Faizkhan-3005/miniature-system.git

# 2. Open the project folder
cd miniature-system
```

---

## 🚀 Step 3: Running the Windows 11 Native App

1. Navigate to the desktop app folder:
   ```powershell
   cd apps/desktop
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Launch FlowSticky in desktop mode:
   ```powershell
   npm run tauri dev
   ```

*(The floating, frosted Mica sticky note overlay will immediately appear on your Windows desktop!)*

### Building a Standalone Installer (`.msi` / `.exe`):
To package the app as a permanent Windows program on your laptop:
```powershell
npm run tauri build
```
The finished installer will be located in:
`apps/desktop/src-tauri/target/release/bundle/msi/`

---

## 🌐 Step 4: Running the Universal Web Dashboard

If you want to view the full workspace dashboard in your browser:

1. Open a new terminal tab and navigate to `apps/web`:
   ```powershell
   cd apps/web
   ```
2. Install dependencies:
   ```powershell
   npm install
   ```
3. Start the web app:
   ```powershell
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in Chrome, Edge, or your preferred browser.
5. *(Optional)* Click the **Install App** button in your browser address bar to install it as a standalone Progressive Web App (PWA).

---

## 📖 User Tutorial: How to Use FlowSticky

### 🎯 1. Managing Sticky Notes
- **Create Note**: Click the **`+`** icon on the top tab bar to create a new note.
- **Switch Notes**: Click any note tab in the top bar to switch between notes.
- **Pin Always-on-Top**: The app is pinned to stay floating over your other apps so your focus goals remain visible.
- **Draggable Window**: Click and hold the top bar (`FlowSticky • Windows 11`) to drag the sticky note anywhere across multiple monitors.

### 🔒 2. ADHD Soft Focus Lock Mode
1. In the active note window, type your current focus objective in the **"Active Focus Target"** box (e.g. *"Coding feature X"*).
2. Click the **Lock Icon** in the top title bar.
3. While the lock is active:
   - Whitelisted apps (e.g. VS Code, Teams, Outlook) remain accessible.
   - If a non-whitelisted or distracting app comes into focus, Windows 11 will gently minimize it and keep you in your work zone.
4. Click the Lock icon again whenever you're ready to take a break.

### 📶 3. Offline Mode & Automatic Sync
- If your laptop loses internet connection or Wi-Fi drops, a small status indicator will show **"Offline Mirror (Queued)"**.
- You can continue writing and editing notes without interruption.
- When your Wi-Fi reconnects, FlowSticky automatically uploads your changes using **Last-Write-Wins (LWW)** conflict resolution.

### 👥 4. Sharing Workspaces with Collaborators
- Open the Web Dashboard.
- Navigate to **"Host & Members"** tab.
- Click **"Copy Invite Code"** (e.g. `FLOW88X`) and share it with a colleague or friend.
- Anyone who opens the link can collaborate on the same sticky notes and monitor focus state in real-time.

---

## ❓ Helpful Tips & Troubleshooting

- **Mica Transparency**: The frosted glass visual effect works automatically on Windows 11.
- **Closing the App**: You can minimize the floating note using the **`-`** button or close it from the Windows system tray.
- **Support**: If you encounter any build issues, ensure you ran PowerShell as Administrator and that your Rust toolchain is up to date (`rustup update`).

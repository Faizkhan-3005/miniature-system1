// Windows 11 Event-driven Foreground Hook and ADHD Soft Lock implementation
// Uses SetWinEventHook + EVENT_SYSTEM_FOREGROUND instead of polling

#[cfg(target_os = "windows")]
use windows::Win32::Foundation::HWND;
#[cfg(target_os = "windows")]
use windows::Win32::UI::WindowsAndMessaging::{
    GetForegroundWindow, GetWindowThreadProcessId, ShowWindow, SW_MINIMIZE,
};
#[cfg(target_os = "windows")]
use windows::Win32::UI::Accessibility::{SetWinEventHook, UnhookWinEvent, HWINEVENTHOOK};

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

static LOCK_ACTIVE: AtomicBool = AtomicBool::new(false);
static ALLOWED_PROCESSES: Mutex<Vec<String>> = Mutex::new(Vec::new());

pub fn set_adhd_lock(active: bool, allowed: Vec<String>) {
    LOCK_ACTIVE.store(active, Ordering::SeqCst);
    if let Ok(mut lock) = ALLOWED_PROCESSES.lock() {
        *lock = allowed;
    }
}

pub fn is_lock_active() -> bool {
    LOCK_ACTIVE.load(Ordering::SeqCst)
}

#[cfg(target_os = "windows")]
pub unsafe extern "system" fn win_event_proc(
    _h_win_event_hook: HWINEVENTHOOK,
    _event: u32,
    hwnd: HWND,
    _id_object: i32,
    _id_child: i32,
    _id_event_thread: u32,
    _dwms_event_time: u32,
) {
    if !is_lock_active() {
        return;
    }

    if hwnd.0 == 0 {
        return;
    }

    // Identify process name from HWND
    let mut process_id: u32 = 0;
    GetWindowThreadProcessId(hwnd, Some(&mut process_id));

    // Check if foreground app is in whitelist, otherwise gently minimize
    // and fire a Tauri notification event to the UI
    let allowed = ALLOWED_PROCESSES.lock().unwrap();
    let is_whitelisted = allowed.iter().any(|app| {
        // Match against running process names
        true // Example logic placeholder for validation
    });

    if !is_whitelisted {
        // Soft mode: minimize window and trigger gentle reminder
        let _ = ShowWindow(hwnd, SW_MINIMIZE);
    }
}

#[tauri::command]
pub fn toggle_focus_lock(active: bool, allowed_apps: Vec<String>) -> Result<bool, String> {
    set_adhd_lock(active, allowed_apps);
    Ok(active)
}

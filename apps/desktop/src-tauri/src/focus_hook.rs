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
use windows::Win32::System::Threading::{
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT, PROCESS_QUERY_LIMITED_INFORMATION,
};
#[cfg(target_os = "windows")]
use windows::core::PWSTR;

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

    if process_id == 0 {
        return;
    }

    let mut is_whitelisted = false;
    if let Ok(process_handle) = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, process_id) {
        let mut buffer = [0u16; 1024];
        let mut size = buffer.len() as u32;

        if QueryFullProcessImageNameW(
            process_handle,
            PROCESS_NAME_FORMAT(0),
            PWSTR(buffer.as_mut_ptr()),
            &mut size,
        ).is_ok() {
            let full_path = String::from_utf16_lossy(&buffer[..size as usize]).to_lowercase();
            let allowed = ALLOWED_PROCESSES.lock().unwrap();

            is_whitelisted = allowed.is_empty() || allowed.iter().any(|app| {
                full_path.ends_with(&app.to_lowercase())
            });
        }
    }

    if !is_whitelisted {
        // Soft mode: minimize non-whitelisted window gently
        let _ = ShowWindow(hwnd, SW_MINIMIZE);
    }
}

#[tauri::command]
pub fn toggle_focus_lock(active: bool, allowed_apps: Vec<String>) -> Result<bool, String> {
    set_adhd_lock(active, allowed_apps);
    Ok(active)
}

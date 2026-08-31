// Tauri application entry point with Mica material, SQLite cache & WinEvent hook

mod db;
mod focus_hook;
mod notifications;

use db::{CachedNote, DbState};
use notifications::ToastNotificationPayload;
use tauri::{Manager, State};
use window_vibrancy::apply_mica;

#[tauri::command]
fn get_system_status() -> String {
    "Windows 11 Native Client Active (Mica composited, SQLite Offline Mirror active)".into()
}

#[tauri::command]
fn save_note_offline(state: State<'_, DbState>, note: CachedNote) -> Result<bool, String> {
    state.save_local_note(&note).map_err(|e| e.to_string())?;
    Ok(true)
}

#[tauri::command]
fn get_offline_notes(state: State<'_, DbState>, workspace_id: String) -> Result<Vec<CachedNote>, String> {
    state.get_all_notes(&workspace_id).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_pending_sync_notes(state: State<'_, DbState>) -> Result<Vec<CachedNote>, String> {
    state.get_pending_sync_notes().map_err(|e| e.to_string())
}

pub fn run() {
    let db_state = DbState::new().expect("Failed to initialize SQLite offline cache");

    tauri::Builder::default()
        .manage(db_state)
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();

            #[cfg(target_os = "windows")]
            {
                // Apply Windows 11 Mica material
                let _ = apply_mica(&window, None);
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_system_status,
            focus_hook::toggle_focus_lock,
            save_note_offline,
            get_offline_notes,
            get_pending_sync_notes,
            notifications::show_win11_toast,
            notifications::check_focus_assist_state
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

// Tauri application entry point with Mica / Acrylic background support

mod focus_hook;

use tauri::Manager;
use window_vibrancy::{apply_acrylic, apply_mica};

#[tauri::command]
fn get_system_status() -> String {
    "Windows 11 Native Client Active (Mica composited)".into()
}

pub fn run() {
    tauri::Builder::default()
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
            focus_hook::toggle_focus_lock
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}

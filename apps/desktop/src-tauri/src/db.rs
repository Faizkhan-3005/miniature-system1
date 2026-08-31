// Local SQLite offline mirror and synchronization engine
// Reconciles offline pending writes with Last-Write-Wins (LWW) resolution

use rusqlite::{params, Connection, Result};
use serde::{Deserialize, Serialize};
use std::sync::Mutex;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CachedNote {
    pub id: String,
    pub workspace_id: String,
    pub title: String,
    pub content: String,
    pub color: String,
    pub is_pinned: bool,
    pub updated_at: String,
    pub is_pending_sync: bool,
}

pub struct DbState {
    pub conn: Mutex<Connection>,
}

impl DbState {
    pub fn new() -> Result<Self> {
        let conn = Connection::open("flowsticky_local.db")?;
        
        // Initialize SQLite local cache tables
        conn.execute(
            "CREATE TABLE IF NOT EXISTS local_notes (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                title TEXT,
                content TEXT,
                color TEXT,
                is_pinned INTEGER DEFAULT 0,
                updated_at TEXT NOT NULL,
                is_pending_sync INTEGER DEFAULT 0
            )",
            [],
        )?;

        conn.execute(
            "CREATE TABLE IF NOT EXISTS local_reminders (
                id TEXT PRIMARY KEY,
                workspace_id TEXT NOT NULL,
                message TEXT NOT NULL,
                interval_minutes INTEGER DEFAULT 30,
                next_trigger_at TEXT NOT NULL,
                status TEXT DEFAULT 'active'
            )",
            [],
        )?;

        Ok(Self {
            conn: Mutex::new(conn),
        })
    }

    pub fn save_local_note(&self, note: &CachedNote) -> Result<()> {
        let conn = self.conn.lock().unwrap();
        conn.execute(
            "INSERT INTO local_notes (id, workspace_id, title, content, color, is_pinned, updated_at, is_pending_sync)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)
             ON CONFLICT(id) DO UPDATE SET
                title=excluded.title,
                content=excluded.content,
                color=excluded.color,
                is_pinned=excluded.is_pinned,
                updated_at=excluded.updated_at,
                is_pending_sync=excluded.is_pending_sync",
            params![
                note.id,
                note.workspace_id,
                note.title,
                note.content,
                note.color,
                if note.is_pinned { 1 } else { 0 },
                note.updated_at,
                if note.is_pending_sync { 1 } else { 0 }
            ],
        )?;
        Ok(())
    }

    pub fn get_all_notes(&self, workspace_id: &str) -> Result<Vec<CachedNote>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, workspace_id, title, content, color, is_pinned, updated_at, is_pending_sync 
             FROM local_notes WHERE workspace_id = ?1 ORDER BY is_pinned DESC, updated_at DESC",
        )?;

        let note_iter = stmt.query_map(params![workspace_id], |row| {
            Ok(CachedNote {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                title: row.get(2)?,
                content: row.get(3)?,
                color: row.get(4)?,
                is_pinned: row.get::<_, i32>(5)? == 1,
                updated_at: row.get(6)?,
                is_pending_sync: row.get::<_, i32>(7)? == 1,
            })
        })?;

        let mut notes = Vec::new();
        for note in note_iter {
            notes.push(note?);
        }
        Ok(notes)
    }

    pub fn get_pending_sync_notes(&self) -> Result<Vec<CachedNote>> {
        let conn = self.conn.lock().unwrap();
        let mut stmt = conn.prepare(
            "SELECT id, workspace_id, title, content, color, is_pinned, updated_at, is_pending_sync 
             FROM local_notes WHERE is_pending_sync = 1",
        )?;

        let note_iter = stmt.query_map([], |row| {
            Ok(CachedNote {
                id: row.get(0)?,
                workspace_id: row.get(1)?,
                title: row.get(2)?,
                content: row.get(3)?,
                color: row.get(4)?,
                is_pinned: row.get::<_, i32>(5)? == 1,
                updated_at: row.get(6)?,
                is_pending_sync: true,
            })
        })?;

        let mut notes = Vec::new();
        for note in note_iter {
            notes.push(note?);
        }
        Ok(notes)
    }
}

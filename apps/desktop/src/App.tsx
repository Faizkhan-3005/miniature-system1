import React, { useState, useEffect } from 'react';
import { Pin, Lock, Zap, Minus, Wifi, WifiOff, RefreshCw, AlertCircle, Plus } from 'lucide-react';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  color: string;
  is_pinned: boolean;
  updated_at: string;
  is_pending_sync?: boolean;
}

export default function App() {
  const [activeTask, setActiveTask] = useState('Deep Work: Feature Refinement');
  const [isLocked, setIsLocked] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [conflictAlert, setConflictAlert] = useState<string | null>(null);

  const [notes, setNotes] = useState<NoteItem[]>([
    {
      id: 'n1',
      title: '🎯 Sprint Target',
      content: 'Complete Phase 3 Windows 11 client offline sync and Mica compositing.',
      color: 'yellow',
      is_pinned: true,
      updated_at: new Date().toISOString(),
    },
    {
      id: 'n2',
      title: '⚡ Offline Queue Note',
      content: 'Local writes are staged in SQLite and reconciled via LWW on reconnect.',
      color: 'emerald',
      is_pinned: false,
      updated_at: new Date().toISOString(),
    },
  ]);

  const [activeNoteIndex, setActiveNoteIndex] = useState(0);
  const currentNote = notes[activeNoteIndex] || notes[0];

  const toggleLock = async () => {
    setIsLocked(!isLocked);
  };

  const handleUpdateContent = (newContent: string) => {
    const updated = notes.map((n, idx) =>
      idx === activeNoteIndex
        ? {
            ...n,
            content: newContent,
            updated_at: new Date().toISOString(),
            is_pending_sync: !isOnline,
          }
        : n
    );
    setNotes(updated);
  };

  const handleAddNewNote = () => {
    const newNote: NoteItem = {
      id: `local-${Date.now()}`,
      title: '📝 Quick Note',
      content: '',
      color: 'blue',
      is_pinned: false,
      updated_at: new Date().toISOString(),
      is_pending_sync: !isOnline,
    };
    setNotes([newNote, ...notes]);
    setActiveNoteIndex(0);
  };

  const simulateConflict = () => {
    setConflictAlert('Note was modified remotely by Alex. Updated to latest version.');
    setTimeout(() => setConflictAlert(null), 5000);
  };

  return (
    <div className="flex h-screen w-full select-none flex-col rounded-2xl border border-white/20 bg-slate-950/80 p-3.5 text-slate-100 shadow-2xl backdrop-blur-2xl">
      {/* Draggable Titlebar */}
      <div data-tauri-drag-region className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <h1 className="text-[11px] font-bold tracking-wider text-slate-200 uppercase">
            FlowSticky • Windows 11
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsOnline(!isOnline)}
            className="rounded p-1 text-slate-400 hover:text-white"
            title={isOnline ? 'Simulate Offline Mode' : 'Go Online & Sync'}
          >
            {isOnline ? <Wifi className="h-3 w-3 text-emerald-400" /> : <WifiOff className="h-3 w-3 text-amber-400" />}
          </button>
          <button
            onClick={toggleLock}
            className={`rounded p-1 transition ${
              isLocked ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-white'
            }`}
            title="Toggle ADHD Soft Lock"
          >
            <Lock className="h-3 w-3" />
          </button>
          <button className="rounded p-1 text-slate-400 hover:text-white" title="Pin Always on Top">
            <Pin className="h-3 w-3 fill-current text-indigo-400" />
          </button>
          <button className="rounded p-1 text-slate-400 hover:text-white" title="Minimize">
            <Minus className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Conflict Toast Notification */}
      {conflictAlert && (
        <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 p-2 text-[10px] text-amber-300">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{conflictAlert}</span>
        </div>
      )}

      {/* Note Tabs Bar */}
      <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {notes.map((note, idx) => (
          <button
            key={note.id}
            onClick={() => setActiveNoteIndex(idx)}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition ${
              activeNoteIndex === idx
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-white/5 text-slate-400 hover:bg-white/10'
            }`}
          >
            <span className="truncate max-w-[80px]">{note.title}</span>
            {note.is_pending_sync && <RefreshCw className="h-2.5 w-2.5 animate-spin text-amber-300" />}
          </button>
        ))}
        <button
          onClick={handleAddNewNote}
          className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10 text-slate-300 hover:bg-white/20"
          title="New Note"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>

      {/* Active Focus Target & Editor */}
      <div className="flex flex-1 flex-col pt-2 space-y-2">
        <div className="rounded-lg bg-black/30 p-2 border border-white/5">
          <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Active Focus Target</span>
          <input
            type="text"
            value={activeTask}
            onChange={(e) => setActiveTask(e.target.value)}
            className="mt-0.5 w-full bg-transparent text-xs font-semibold text-amber-300 focus:outline-none"
          />
        </div>

        <textarea
          value={currentNote?.content || ''}
          onChange={(e) => handleUpdateContent(e.target.value)}
          className="flex-1 w-full resize-none rounded-lg bg-black/30 p-2.5 text-xs leading-relaxed text-slate-200 placeholder-slate-500 border border-white/5 focus:outline-none font-medium"
          placeholder="Jot down notes or thoughts..."
        />
      </div>

      {/* Status Bar */}
      <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-1.5 text-[9px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="flex items-center gap-1">
            <Zap className="h-2.5 w-2.5 text-amber-400" />
            {isLocked ? 'Soft Lock Active' : 'Idle Flow'}
          </span>
          <span>•</span>
          <span className={isOnline ? 'text-emerald-400' : 'text-amber-400'}>
            {isOnline ? 'SQLite Synced' : 'Offline Mirror (Queued)'}
          </span>
        </div>
        <button
          onClick={simulateConflict}
          className="text-slate-500 hover:text-slate-300 text-[9px] underline"
          title="Simulate remote update conflict"
        >
          Test Sync LWW
        </button>
      </div>
    </div>
  );
}

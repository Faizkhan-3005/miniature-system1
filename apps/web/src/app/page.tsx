'use client';

import React, { useState, useEffect } from 'react';
import {
  StickyNote,
  Zap,
  Bell,
  Share2,
  Users,
  Lock,
  Plus,
  Trash2,
  Pin,
  CheckCircle,
  Copy,
  Clock,
  Sparkles,
  RefreshCw,
  Monitor
} from 'lucide-react';

interface Workspace {
  id: string;
  name: string;
  invite_code: string;
  role: 'owner' | 'member';
}

interface Note {
  id: string;
  workspace_id: string;
  title: string;
  content: string;
  color: string;
  is_pinned: boolean;
  updated_at: string;
  updated_by_name?: string;
}

interface MemberFlow {
  id: string;
  user_name: string;
  active_task: string;
  status: 'idle' | 'focusing' | 'break' | 'completed';
  adhd_lock_active: boolean;
  lock_mode: 'soft' | 'strict';
  last_heartbeat: string;
}

interface Reminder {
  id: string;
  message: string;
  interval_minutes: number;
  next_trigger_at: string;
  status: 'active' | 'snoozed' | 'dismissed';
}

const NOTE_COLORS: Record<string, { bg: string; border: string; text: string; header: string }> = {
  yellow: { bg: 'bg-amber-100/90', border: 'border-amber-300', text: 'text-amber-950', header: 'bg-amber-200/80' },
  emerald: { bg: 'bg-emerald-100/90', border: 'border-emerald-300', text: 'text-emerald-950', header: 'bg-emerald-200/80' },
  blue: { bg: 'bg-sky-100/90', border: 'border-sky-300', text: 'text-sky-950', header: 'bg-sky-200/80' },
  purple: { bg: 'bg-purple-100/90', border: 'border-purple-300', text: 'text-purple-950', header: 'bg-purple-200/80' },
  pink: { bg: 'bg-pink-100/90', border: 'border-pink-300', text: 'text-pink-950', header: 'bg-pink-200/80' },
  orange: { bg: 'bg-orange-100/90', border: 'border-orange-300', text: 'text-orange-950', header: 'bg-orange-200/80' },
};

export default function WebDashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'canvas' | 'workflow' | 'reminders' | 'sharing'>('canvas');

  useEffect(() => {
    setMounted(true);
  }, []);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace>({
    id: 'ws-101',
    name: 'Main Focus & Strategy',
    invite_code: 'FLOW88X',
    role: 'owner',
  });

  const [copiedCode, setCopiedCode] = useState(false);

  // Notes state
  const [notes, setNotes] = useState<Note[]>([
    {
      id: 'n1',
      workspace_id: 'ws-101',
      title: '🎯 Sprint Deliverables',
      content: '1. Ship Windows 11 Native Client\n2. Setup Supabase Realtime pub/sub\n3. Verify Mica styling',
      color: 'yellow',
      is_pinned: true,
      updated_at: new Date().toISOString(),
      updated_by_name: 'You',
    },
    {
      id: 'n2',
      workspace_id: 'ws-101',
      title: '🧠 Hyperfocus Guardrails',
      content: 'Take 5 min water break every 45 mins. Keep Teams on DND during deep work blocks.',
      color: 'emerald',
      is_pinned: false,
      updated_at: new Date(Date.now() - 3600000).toISOString(),
      updated_by_name: 'Alex (Member)',
    },
    {
      id: 'n3',
      workspace_id: 'ws-101',
      title: '⚡ Quick Brain Dump',
      content: 'Explore Windows App SDK notification snooze triggers & WinEvent foreground hook optimization.',
      color: 'purple',
      is_pinned: false,
      updated_at: new Date(Date.now() - 7200000).toISOString(),
      updated_by_name: 'You',
    },
  ]);

  // Workflow State
  const [memberFlows, setMemberFlows] = useState<MemberFlow[]>([
    {
      id: 'u1',
      user_name: 'You (Windows 11 Client)',
      active_task: 'Refactoring background SetWinEventHook foreground handler',
      status: 'focusing',
      adhd_lock_active: true,
      lock_mode: 'soft',
      last_heartbeat: 'Just now',
    },
    {
      id: 'u2',
      user_name: 'Alex (Web Dashboard)',
      active_task: 'Reviewing Copilot Declarative Plugin manifest & API contracts',
      status: 'focusing',
      adhd_lock_active: false,
      lock_mode: 'soft',
      last_heartbeat: '2 mins ago',
    },
  ]);

  // Reminders
  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: 'r1',
      message: 'Take a standup posture check & drink 250ml water',
      interval_minutes: 30,
      next_trigger_at: 'In 12 minutes',
      status: 'active',
    },
    {
      id: 'r2',
      message: 'Log current micro-task progress to team space',
      interval_minutes: 60,
      next_trigger_at: 'In 42 minutes',
      status: 'active',
    },
  ]);

  // New Note state
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteColor, setNewNoteColor] = useState('yellow');
  const [showAddModal, setShowAddModal] = useState(false);

  const handleCopyInvite = () => {
    navigator.clipboard.writeText(`https://flowsticky.app/join/${activeWorkspace.invite_code}`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleCreateNote = () => {
    if (!newNoteTitle.trim() && !newNoteContent.trim()) return;
    const newNote: Note = {
      id: `n-${Date.now()}`,
      workspace_id: activeWorkspace.id,
      title: newNoteTitle || 'Untitled Note',
      content: newNoteContent,
      color: newNoteColor,
      is_pinned: false,
      updated_at: new Date().toISOString(),
      updated_by_name: 'You',
    };
    setNotes([newNote, ...notes]);
    setNewNoteTitle('');
    setNewNoteContent('');
    setShowAddModal(false);
  };

  const togglePin = (id: string) => {
    setNotes(notes.map((n) => (n.id === id ? { ...n, is_pinned: !n.is_pinned } : n)));
  };

  const deleteNote = (id: string) => {
    setNotes(notes.filter((n) => n.id !== id));
  };

  const toggleLockMode = (userId: string) => {
    setMemberFlows(
      memberFlows.map((m) =>
        m.id === userId
          ? {
              ...m,
              adhd_lock_active: !m.adhd_lock_active,
            }
          : m
      )
    );
  };

  if (!mounted) {
    return (
      <div className="flex h-screen flex-col bg-[#080c14] text-slate-100 items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 shadow-lg shadow-indigo-500/20 animate-pulse">
            <StickyNote className="h-5 w-5 text-white" />
          </div>
          <span className="text-sm font-semibold tracking-wider text-slate-300">Loading FlowSticky...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex h-screen flex-col bg-[#080c14] text-slate-100"
      suppressHydrationWarning
    >
      {/* Top Navigation Header */}
      <header className="glass-panel flex items-center justify-between border-b border-slate-800/80 px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 shadow-lg shadow-indigo-500/20">
            <StickyNote className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white">FlowSticky</h1>
              <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
                v2 Universal Hub
              </span>
            </div>
            <p className="text-xs text-slate-400">Workspace: <span className="font-medium text-slate-200">{activeWorkspace.name}</span></p>
          </div>
        </div>

        {/* Workspace Quick Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyInvite}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700 hover:text-white"
          >
            {copiedCode ? <CheckCircle className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedCode ? 'Invite Link Copied!' : `Invite Code: ${activeWorkspace.invite_code}`}
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            New Sticky Note
          </button>
        </div>
      </header>

      {/* Main App Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar Navigation */}
        <nav className="glass-panel flex w-64 flex-col justify-between border-r border-slate-800/80 p-4">
          <div className="space-y-1">
            <button
              onClick={() => setActiveTab('canvas')}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'canvas'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <StickyNote className="h-4 w-4" />
              Notes Canvas
              <span className="ml-auto rounded-full bg-slate-900/60 px-2 py-0.5 text-xs text-slate-300">
                {notes.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('workflow')}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'workflow'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Zap className="h-4 w-4" />
              ADHD Flow State
              <span className="ml-auto flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </button>

            <button
              onClick={() => setActiveTab('reminders')}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'reminders'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Bell className="h-4 w-4" />
              Scheduled Reminders
            </button>

            <button
              onClick={() => setActiveTab('sharing')}
              className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                activeTab === 'sharing'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Users className="h-4 w-4" />
              Host & Members
            </button>
          </div>

          {/* Windows 11 Bridge Status Badge */}
          <div className="glass-card rounded-xl border border-slate-800 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Monitor className="h-4 w-4 text-sky-400" />
              Windows 11 Native Sync
            </div>
            <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">
              Tauri v2 Desktop Client linked. Event-driven foreground hooks active.
            </p>
            <div className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Realtime WebSocket Connected
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: STICKY NOTES CANVAS */}
          {activeTab === 'canvas' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">Live Workspace Board</h2>
                  <p className="text-xs text-slate-400">Shared sticky notes synchronized across web and Windows 11 clients in real time.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {notes.map((note) => {
                  const theme = NOTE_COLORS[note.color] || NOTE_COLORS.yellow;
                  return (
                    <div
                      key={note.id}
                      className={`group relative flex flex-col justify-between rounded-2xl border ${theme.border} ${theme.bg} ${theme.text} p-4 shadow-xl transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl min-h-[220px]`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 border-b border-black/10 pb-2">
                          <h3 className="font-bold text-sm leading-snug">{note.title}</h3>
                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                            <button
                              onClick={() => togglePin(note.id)}
                              className={`rounded p-1 hover:bg-black/10 transition ${note.is_pinned ? 'text-indigo-900 font-bold' : ''}`}
                              title={note.is_pinned ? 'Unpin' : 'Pin to top'}
                            >
                              <Pin className={`h-3.5 w-3.5 ${note.is_pinned ? 'fill-current' : ''}`} />
                            </button>
                            <button
                              onClick={() => deleteNote(note.id)}
                              className="rounded p-1 hover:bg-black/10 text-rose-900 transition"
                              title="Delete note"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2.5 whitespace-pre-wrap text-xs leading-relaxed font-medium opacity-90">
                          {note.content}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-2 text-[10px] font-semibold opacity-70">
                        <span>by {note.updated_by_name || 'Member'}</span>
                        <span suppressHydrationWarning>
                          {mounted ? new Date(note.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Recently'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: ADHD FLOW STATE & REMOTE LOCK */}
          {activeTab === 'workflow' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="text-xl font-bold text-white">ADHD Focus State & Remote Nudge Control</h2>
                <p className="text-xs text-slate-400">Monitor active member focus blocks and trigger gentle/strict flow locks remotely.</p>
              </div>

              <div className="space-y-4">
                {memberFlows.map((flow) => (
                  <div key={flow.id} className="glass-card rounded-2xl border border-slate-800 p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-200 text-sm">{flow.user_name}</h4>
                          <span className="text-[11px] text-slate-400">Heartbeat: {flow.last_heartbeat}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          flow.status === 'focusing' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-slate-700 text-slate-300'
                        }`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          {flow.status.toUpperCase()}
                        </span>

                        <button
                          onClick={() => toggleLockMode(flow.id)}
                          className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            flow.adhd_lock_active
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:bg-rose-500/30'
                              : 'bg-indigo-600 text-white hover:bg-indigo-500'
                          }`}
                        >
                          <Lock className="h-3.5 w-3.5" />
                          {flow.adhd_lock_active ? 'Release Lock' : 'Trigger Soft Lock'}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-900/60 p-3.5 border border-slate-800/60">
                      <span className="text-[11px] font-semibold text-slate-400">Current Task:</span>
                      <p className="mt-1 text-sm font-medium text-slate-200">{flow.active_task || 'No active task selected'}</p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                      <span>Mode: <strong className="text-slate-300 capitalize">{flow.lock_mode} Mode</strong> (Event-driven SetWinEventHook)</span>
                      <span>Whitelisted: <code className="text-indigo-400">code.exe, teams.exe, outlook.exe</code></span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SCHEDULED REMINDERS */}
          {activeTab === 'reminders' && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-xl font-bold text-white">Automated Scheduled Reminders</h2>
                <p className="text-xs text-slate-400">Evaluated every minute via Supabase pg_cron & dispatched to Windows 11 Toasts.</p>
              </div>

              <div className="space-y-3">
                {reminders.map((rem) => (
                  <div key={rem.id} className="glass-card flex items-center justify-between rounded-xl border border-slate-800 p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-200 text-sm">{rem.message}</h4>
                        <p className="text-xs text-slate-400">Interval: Every {rem.interval_minutes}m • Next trigger: <span className="text-indigo-400 font-medium">{rem.next_trigger_at}</span></p>
                      </div>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20">
                      Active
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: HOST & MEMBERS MANAGEMENT */}
          {activeTab === 'sharing' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h2 className="text-xl font-bold text-white">Workspace Sharing & Members</h2>
                <p className="text-xs text-slate-400">Manage who has access to this shared sticky space and invite new collaborators.</p>
              </div>

              <div className="glass-card rounded-2xl border border-slate-800 p-5 space-y-4">
                <h3 className="font-bold text-sm text-slate-200">Invite Code & Link</h3>
                <p className="text-xs text-slate-400">
                  Share this code with teammates. They can accept it from any browser, tablet, or phone to gain real-time note and flow access.
                </p>

                <div className="flex items-center gap-3">
                  <input
                    readOnly
                    value={`https://flowsticky.app/join/${activeWorkspace.invite_code}`}
                    className="flex-1 rounded-lg border border-slate-700 bg-slate-900/90 px-3.5 py-2 text-xs font-mono text-slate-300"
                  />
                  <button
                    onClick={handleCopyInvite}
                    className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* New Sticky Note Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700/80 p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-white">Create New Sticky Note</h3>
            
            <div>
              <label className="text-xs font-semibold text-slate-300">Title</label>
              <input
                type="text"
                placeholder="e.g. Focus Goal"
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Content</label>
              <textarea
                rows={4}
                placeholder="Write your note, action items, or reminders..."
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300">Color Palette</label>
              <div className="mt-2 flex items-center gap-2">
                {Object.keys(NOTE_COLORS).map((c) => (
                  <button
                    key={c}
                    onClick={() => setNewNoteColor(c)}
                    className={`h-7 w-7 rounded-full border-2 transition ${
                      NOTE_COLORS[c].bg
                    } ${newNoteColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNote}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Add Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

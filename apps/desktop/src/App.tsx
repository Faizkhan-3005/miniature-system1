import React, { useState } from 'react';
import { Pin, X, Lock, Zap, Minus } from 'lucide-react';

export default function App() {
  const [activeTask, setActiveTask] = useState('Deep Work: Feature Refinement');
  const [isLocked, setIsLocked] = useState(false);
  const [content, setContent] = useState(
    '• Focus block active until 11:30 AM\n• Whitelisted apps: VS Code, Teams\n• Don\'t forget to drink water!'
  );

  const toggleLock = async () => {
    setIsLocked(!isLocked);
  };

  return (
    <div className="flex h-screen w-full select-none flex-col rounded-2xl border border-white/20 bg-slate-900/80 p-4 text-slate-100 shadow-2xl backdrop-blur-xl">
      {/* Draggable Titlebar */}
      <div data-tauri-drag-region className="flex items-center justify-between border-b border-white/10 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <h1 className="text-xs font-bold tracking-wider text-slate-200 uppercase">
            FlowSticky • Win 11
          </h1>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleLock}
            className={`rounded p-1 transition ${
              isLocked ? 'bg-rose-500/20 text-rose-300' : 'text-slate-400 hover:text-white'
            }`}
            title="Toggle ADHD Soft Lock"
          >
            <Lock className="h-3.5 w-3.5" />
          </button>
          <button className="rounded p-1 text-slate-400 hover:text-white" title="Pin Always on Top">
            <Pin className="h-3.5 w-3.5 fill-current text-indigo-400" />
          </button>
          <button className="rounded p-1 text-slate-400 hover:text-white" title="Minimize">
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Focus Note Content */}
      <div className="flex flex-1 flex-col pt-3 space-y-3">
        <div className="rounded-lg bg-black/20 p-2.5 border border-white/5">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Active Focus Target</span>
          <input
            type="text"
            value={activeTask}
            onChange={(e) => setActiveTask(e.target.value)}
            className="mt-0.5 w-full bg-transparent text-xs font-semibold text-amber-300 focus:outline-none"
          />
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 w-full resize-none rounded-lg bg-black/20 p-2.5 text-xs leading-relaxed text-slate-200 placeholder-slate-500 border border-white/5 focus:outline-none"
          placeholder="Type notes or bullet points..."
        />
      </div>

      {/* Status Bar */}
      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-slate-400">
        <span className="flex items-center gap-1">
          <Zap className="h-3 w-3 text-amber-400" />
          {isLocked ? 'Soft Nudge Active' : 'Idle Flow'}
        </span>
        <span className="text-slate-400">Mica composited</span>
      </div>
    </div>
  );
}

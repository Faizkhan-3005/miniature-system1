'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import WebDashboard with SSR disabled to prevent browser extension attribute collisions
const DashboardComponent = dynamic(() => import('@/components/DashboardClient'), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen flex-col bg-[#080c14] text-slate-100 items-center justify-center">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-indigo-600 shadow-lg shadow-indigo-500/20 animate-pulse">
          <span className="text-white font-bold">FS</span>
        </div>
        <span className="text-sm font-semibold tracking-wider text-slate-300">Loading FlowSticky...</span>
      </div>
    </div>
  ),
});

export default function Page() {
  return <DashboardComponent />;
}

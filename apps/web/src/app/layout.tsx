import type { Metadata } from 'next';
import './globals.css';
import { ServiceWorkerRegister } from '@/components/ServiceWorkerRegister';

export const metadata: Metadata = {
  title: 'FlowSticky | ADHD Flow Tracker & Shared Sticky Notes',
  description: 'Cross-platform virtual sticky notes, ADHD flow tracker, and collaborative workspaces.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className="min-h-screen bg-[#090d16] text-slate-100 antialiased selection:bg-indigo-500/30"
        suppressHydrationWarning
      >
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}

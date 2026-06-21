'use client';

import Sidebar from './Sidebar';
import TopBar from './TopBar';
import MobileNav from './MobileNav';

export default function AppShell({ children, isWorkerView = false, hideTopBar = false }) {
  return (
    <>
      <Sidebar isWorkerView={isWorkerView} />
      <main className="md:ml-[260px] min-h-screen pb-24">
        {!hideTopBar && <TopBar />}
        {children}
      </main>
      <MobileNav />
    </>
  );
}

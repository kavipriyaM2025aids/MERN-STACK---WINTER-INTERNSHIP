import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import { SystemBanner } from "../components/SystemBanner";
import { Navbar } from "../components/Navbar";
import { Sidebar } from "../components/Sidebar";
import { useSocket } from "../hooks/useSocket";

export function AppLayout({ searchQuery, onSearchChange }) {
  const { connected } = useSocket();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <SystemBanner connected={connected} />
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onToggleMobileNav={() => setMobileNavOpen((prev) => !prev)}
      />
      <div className="mx-auto grid max-w-[1550px] md:grid-cols-[210px_1fr]">
        <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
        <main className="min-w-0 p-4 md:p-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

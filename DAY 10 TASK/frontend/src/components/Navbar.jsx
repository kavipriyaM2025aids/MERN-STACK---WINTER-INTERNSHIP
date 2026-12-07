import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, LogOut, Menu } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { NotificationBell } from "./NotificationBell";

export function Navbar({ searchQuery, onSearchChange, onToggleMobileNav }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 md:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMobileNav}
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle navigation"
        >
          <Menu size={20} />
        </button>
        <Link to="/" className="text-xl font-extrabold tracking-tight text-[#203e60]">
          PulseWorks
        </Link>
      </div>

      <div className="relative hidden max-w-md flex-1 sm:block">
        <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#203e60] focus:bg-white"
        />
      </div>

      <div className="flex items-center gap-3">
        <NotificationBell />
        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3 hover:bg-slate-100"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#203e60] text-xs font-bold text-white">
            {initials}
          </span>
          <span className="hidden text-xs font-semibold text-slate-700 md:block">
            {user?.name} · <span className="uppercase text-slate-500">{user?.role}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          title="Log out"
        >
          <LogOut size={16} />
          <span className="hidden lg:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}

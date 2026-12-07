import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ListTodo,
  ChartNoAxesColumn,
  MessageSquare,
  Settings,
  Shield,
  UserCircle
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export function Sidebar({ mobileOpen, onClose }) {
  const { user } = useAuth();

  const items = [
    { to: "/", label: "Tasks", icon: LayoutDashboard, end: true },
    { to: "/tasks", label: "Task List", icon: ListTodo },
    { to: "/analytics", label: "Analytics", icon: ChartNoAxesColumn },
    { to: "/chat", label: "Chat & Alerts", icon: MessageSquare },
    { to: "/settings", label: "Settings", icon: Settings },
    ...(user?.role === "admin" ? [{ to: "/admin", label: "Admin", icon: Shield }] : []),
    { to: "/profile", label: "Profile", icon: UserCircle }
  ];

  return (
    <aside
      className={`${
        mobileOpen ? "block" : "hidden"
      } border-b border-slate-200 bg-white p-4 md:block md:min-h-[calc(100vh-94px)] md:border-b-0 md:border-r`}
    >
      <nav className="flex flex-col gap-1.5">
        {items.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-[#203e60] text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

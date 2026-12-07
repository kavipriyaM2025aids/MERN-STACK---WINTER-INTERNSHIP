import React from "react";
import { Activity } from "lucide-react";
import { useSocket } from "../hooks/useSocket";
import { formatRelativeTime } from "../utils/formatDate";

export function ActivityFeed() {
  const { activities } = useSocket();

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-800">
          <Activity size={17} className="text-[#203e60]" />
          Activity feed
        </h2>
        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
          Live
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="py-6 text-center text-xs text-slate-400">
          Workspace events will appear here in real time.
        </p>
      ) : (
        <ul className="space-y-4">
          {activities.slice(0, 12).map((item) => {
            const actorName = item.actor?.name || item.actorName || "System";
            const initial = actorName.charAt(0).toUpperCase();
            return (
              <li key={item._id} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-700">
                  {initial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs leading-5 text-slate-700">{item.description}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatRelativeTime(item.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

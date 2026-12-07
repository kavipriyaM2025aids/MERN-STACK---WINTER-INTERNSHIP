import React from "react";
import { Link } from "react-router-dom";
import { Paperclip, Calendar, User } from "lucide-react";
import { StatusBadge, PriorityBadge } from "./StatusBadge";
import { formatShortDate } from "../utils/formatDate";

export function TaskCard({ task }) {
  const attachmentCount = task.attachments?.length || (task.attachment ? 1 : 0);

  return (
    <Link
      to={`/tasks/${task._id}`}
      className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
    >
      <div>
        <h3 className="mb-3 line-clamp-1 text-base font-bold text-slate-900">{task.title}</h3>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
        <p className="mb-4 line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
          {task.description || "No description added."}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1">
          <Calendar size={13} />
          {task.dueDate ? `Due ${formatShortDate(task.dueDate)}` : "No due date"}
        </span>

        <div className="flex items-center gap-2">
          {attachmentCount > 0 && (
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Paperclip size={13} />
              {attachmentCount}
            </span>
          )}
          {task.assignedTo?.name && (
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700">
              <User size={11} />
              {task.assignedTo.name.split(" ")[0]}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

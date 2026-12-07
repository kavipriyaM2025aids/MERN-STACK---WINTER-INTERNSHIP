import React, { useEffect, useState } from "react";
import { ChartNoAxesColumn, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { taskService } from "../services/taskService";
import { userService } from "../services/userService";
import { useAuth } from "../hooks/useAuth";

export function AnalyticsPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const taskRes = await taskService.listTasks();
        setTasks(taskRes.tasks || []);
        if (user?.role === "admin") {
          const userRes = await userService.listUsers();
          setUsers(userRes.users || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  if (loading) {
    return <div className="text-sm text-slate-500">Loading analytics...</div>;
  }

  const total = tasks.length;
  const todo = tasks.filter((t) => t.status === "To do").length;
  const doing = tasks.filter((t) => t.status === "Doing").length;
  const done = tasks.filter((t) => t.status === "Done").length;
  const completionRate = total > 0 ? Math.round((done / total) * 100) : 0;

  const highPriority = tasks.filter((t) => t.priority === "High").length;
  const mediumPriority = tasks.filter((t) => t.priority === "Medium").length;
  const lowPriority = tasks.filter((t) => t.priority === "Low").length;
  const overdue = tasks.filter(
    (t) => t.dueDate && t.status !== "Done" && new Date(t.dueDate) < new Date()
  ).length;

  const pct = (count) => (total > 0 ? Math.round((count / total) * 100) : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          {user?.role === "admin"
            ? "Workspace-wide task velocity and member workload metrics"
            : "Personal task completion and priority distribution"}
        </p>
      </div>

      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Completion Rate</span>
            <CheckCircle2 size={18} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{completionRate}%</p>
          <p className="mt-1 text-xs text-slate-500">
            {done} of {total} tasks completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">In Progress</span>
            <Clock size={18} className="text-blue-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{doing}</p>
          <p className="mt-1 text-xs text-slate-500">{todo} waiting in To do</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">High Priority</span>
            <ChartNoAxesColumn size={18} className="text-amber-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{highPriority}</p>
          <p className="mt-1 text-xs text-slate-500">{pct(highPriority)}% of workload</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase">Overdue</span>
            <AlertTriangle size={18} className="text-red-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-red-600">{overdue}</p>
          <p className="mt-1 text-xs text-slate-500">Open tasks past due date</p>
        </div>
      </div>

      {/* Distribution Bars */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-slate-900">Tasks by Status</h2>
          <div className="space-y-4">
            {[
              { label: "To do", count: todo, color: "bg-slate-500" },
              { label: "Doing", count: doing, color: "bg-[#203e60]" },
              { label: "Done", count: done, color: "bg-emerald-600" }
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>{row.label}</span>
                  <span>
                    {row.count} ({pct(row.count)}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${pct(row.count)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-slate-900">Tasks by Priority</h2>
          <div className="space-y-4">
            {[
              { label: "High", count: highPriority, color: "bg-red-600" },
              { label: "Medium", count: mediumPriority, color: "bg-amber-500" },
              { label: "Low", count: lowPriority, color: "bg-slate-400" }
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
                  <span>{row.label}</span>
                  <span>
                    {row.count} ({pct(row.count)}%)
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${row.color}`}
                    style={{ width: `${pct(row.count)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Admin Team Workload */}
      {user?.role === "admin" && users.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-slate-900">Member Workload</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-4">Member</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">To do</th>
                  <th className="py-2 pr-4">Doing</th>
                  <th className="py-2 pr-4">Done</th>
                  <th className="py-2">Total Assigned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800">{u.name}</td>
                    <td className="py-2.5 pr-4 text-xs uppercase text-slate-500">{u.role}</td>
                    <td className="py-2.5 pr-4">{u.taskStats?.todo || 0}</td>
                    <td className="py-2.5 pr-4">{u.taskStats?.doing || 0}</td>
                    <td className="py-2.5 pr-4">{u.taskStats?.done || 0}</td>
                    <td className="py-2.5 font-bold text-[#203e60]">{u.taskStats?.total || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

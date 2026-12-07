import React, { useCallback, useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import { taskService } from "../services/taskService";
import { userService } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { useDebounce } from "../hooks/useDebounce";
import { TaskCard } from "../components/TaskCard";
import { TaskModal } from "../components/TaskModal";
import { ActivityFeed } from "../components/ActivityFeed";

const FILTERS = ["All", "To do", "Doing", "Done"];

export function DashboardPage({ globalSearch = "", onGlobalSearchChange }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, todo: 0, doing: 0, done: 0 });
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [users, setUsers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(globalSearch, 250);

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const data = await taskService.listTasks({
        status: filter,
        search: debouncedSearch,
        sortBy,
        order: sortBy === "dueDate" ? "asc" : "desc"
      });
      setTasks(data.tasks || []);
      setStats(data.stats || { total: 0, todo: 0, doing: 0, done: 0 });
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks");
    } finally {
      setLoading(false);
    }
  }, [filter, debouncedSearch, sortBy]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    if (user?.role === "admin") {
      userService.listDirectory().then((d) => setUsers(d.users || [])).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleSync = () => loadTasks();
    socket.on("task:created", handleSync);
    socket.on("task:updated", handleSync);
    socket.on("task:deleted", handleSync);
    return () => {
      socket.off("task:created", handleSync);
      socket.off("task:updated", handleSync);
      socket.off("task:deleted", handleSync);
    };
  }, [socket, loadTasks]);

  const handleCreateTask = async (values) => {
    setModalError("");
    try {
      await taskService.createTask(values);
      setModalOpen(false);
      await loadTasks();
    } catch (err) {
      setModalError(err.response?.data?.message || "Could not create task");
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_290px]">
      <section className="min-w-0">
        {/* Dashboard Statistics */}
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              {user?.role === "admin" ? "Workspace Total" : "My Total Tasks"}
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#203e60]">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">To do (Pending)</p>
            <p className="mt-1 text-2xl font-extrabold text-slate-700">{stats.todo}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Doing (In Progress)</p>
            <p className="mt-1 text-2xl font-extrabold text-blue-700">{stats.doing}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Done (Completed)</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-600">{stats.done}</p>
          </div>
        </div>

        {/* Header Row */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {user?.role === "admin"
                ? "Workspace-wide task overview & team assignments"
                : "Your created and assigned workspace tasks"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setModalError("");
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#203e60] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142d49]"
          >
            <Plus size={16} />
            New Task
          </button>
        </div>

        {/* Filter pills + mobile search + sort */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setFilter(status)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  filter === status
                    ? "border-[#203e60] bg-[#203e60] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative sm:hidden">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => onGlobalSearchChange?.(e.target.value)}
                placeholder="Search..."
                className="w-44 rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-sm outline-none"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none focus:border-[#203e60]"
            >
              <option value="updatedAt">Sort: Recently updated</option>
              <option value="priority">Sort: Priority</option>
              <option value="dueDate">Sort: Due date</option>
            </select>
          </div>
        </div>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
            No tasks found. Create your first task to get started.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard key={task._id} task={task} />
            ))}
          </div>
        )}
      </section>

      <ActivityFeed />

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreateTask}
        users={users}
        serverError={modalError}
      />
    </div>
  );
}

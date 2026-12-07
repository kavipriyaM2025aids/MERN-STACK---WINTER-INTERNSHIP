import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Edit3, Eye, Search } from "lucide-react";
import { taskService } from "../services/taskService";
import { userService } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { useDebounce } from "../hooks/useDebounce";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { TaskModal } from "../components/TaskModal";
import { formatShortDate } from "../utils/formatDate";

export function TasksPage({ globalSearch = "", onGlobalSearchChange }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("updatedAt");
  const [order, setOrder] = useState("desc");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const debouncedSearch = useDebounce(globalSearch, 250);

  const loadTasks = useCallback(async () => {
    try {
      setError("");
      const data = await taskService.listTasks({
        status: statusFilter,
        priority: priorityFilter,
        search: debouncedSearch,
        sortBy,
        order
      });
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load task list");
    }
  }, [statusFilter, priorityFilter, debouncedSearch, sortBy, order]);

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
    const sync = () => loadTasks();
    socket.on("task:created", sync);
    socket.on("task:updated", sync);
    socket.on("task:deleted", sync);
    return () => {
      socket.off("task:created", sync);
      socket.off("task:updated", sync);
      socket.off("task:deleted", sync);
    };
  }, [socket, loadTasks]);

  const handleSaveTask = async (values) => {
    setModalError("");
    try {
      if (editingTask) {
        await taskService.updateTask(editingTask._id, values);
      } else {
        await taskService.createTask(values);
      }
      setModalOpen(false);
      setEditingTask(null);
      await loadTasks();
    } catch (err) {
      setModalError(err.response?.data?.message || "Could not save task");
    }
  };

  const handleQuickStatus = async (taskId, status) => {
    try {
      await taskService.updateTask(taskId, { status });
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
    }
  };

  const handleQuickAssign = async (taskId, assignedTo) => {
    try {
      await taskService.assignTask(taskId, assignedTo || null);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Assignment failed");
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await taskService.deleteTask(taskId);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task List</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Filter, sort, assign, and manage all authorized workspace tasks
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalError("");
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#203e60] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142d49]"
        >
          <Plus size={16} />
          New Task
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="mb-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange?.(e.target.value)}
            placeholder="Search by title..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-sm outline-none focus:border-[#203e60]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#203e60]"
        >
          <option value="All">Status: All</option>
          <option value="To do">To do</option>
          <option value="Doing">Doing</option>
          <option value="Done">Done</option>
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#203e60]"
        >
          <option value="All">Priority: All</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#203e60]"
        >
          <option value="updatedAt">Sort by: Updated</option>
          <option value="priority">Sort by: Priority</option>
          <option value="dueDate">Sort by: Due Date</option>
        </select>

        <select
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#203e60]"
        >
          <option value="desc">Order: Descending</option>
          <option value="asc">Order: Ascending</option>
        </select>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Task</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Assigned To</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                  No tasks match your filters.
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task._id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <Link
                      to={`/tasks/${task._id}`}
                      className="font-semibold text-slate-900 hover:text-[#203e60] hover:underline"
                    >
                      {task.title}
                    </Link>
                    <p className="line-clamp-1 text-xs text-slate-400">
                      {task.description || "No description"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={task.status}
                      onChange={(e) => handleQuickStatus(task._id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium"
                    >
                      <option value="To do">To do</option>
                      <option value="Doing">Doing</option>
                      <option value="Done">Done</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {formatShortDate(task.dueDate)}
                  </td>
                  <td className="px-4 py-3">
                    {user?.role === "admin" ? (
                      <select
                        value={task.assignedTo?._id || ""}
                        onChange={(e) => handleQuickAssign(task._id, e.target.value)}
                        className="max-w-[160px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        <option value="">Unassigned</option>
                        {users.map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs text-slate-600">
                        {task.assignedTo?.name || "Unassigned"}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        to={`/tasks/${task._id}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTask(task);
                          setModalError("");
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        title="Edit Task"
                      >
                        <Edit3 size={16} />
                      </button>
                      {user?.role === "admin" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(task._id)}
                          className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                          title="Delete Task"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        users={users}
        serverError={modalError}
      />
    </div>
  );
}

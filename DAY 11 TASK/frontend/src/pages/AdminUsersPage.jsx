import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, UserCheck, UserX, Eye } from "lucide-react";
import { userService } from "../services/userService";
import { taskService } from "../services/taskService";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const { onlineUserIds } = useSocket();
  const [users, setUsers] = useState([]);
  const [selectedDetails, setSelectedDetails] = useState(null);
  const [allTasks, setAllTasks] = useState([]);
  const [assignTaskId, setAssignTaskId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async () => {
    try {
      setError("");
      const [userRes, taskRes] = await Promise.all([
        userService.listUsers(),
        taskService.listTasks()
      ]);
      setUsers(userRes.users || []);
      setAllTasks(taskRes.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, role) => {
    setError("");
    setMessage("");
    try {
      await userService.updateUserRoleStatus(userId, { role });
      setMessage("User role updated");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Role update failed");
    }
  };

  const handleToggleActive = async (target) => {
    setError("");
    setMessage("");
    try {
      await userService.updateUserRoleStatus(target._id, { isActive: !target.isActive });
      setMessage(`User ${target.isActive ? "deactivated" : "activated"}`);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
    }
  };

  const handleInspectUser = async (userId) => {
    try {
      setError("");
      const data = await userService.getUserById(userId);
      setSelectedDetails(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load user details");
    }
  };

  const handleAssignTaskToSelected = async (e) => {
    e.preventDefault();
    if (!selectedDetails?.user?._id || !assignTaskId) return;
    try {
      setError("");
      await taskService.assignTask(assignTaskId, selectedDetails.user._id);
      setAssignTaskId("");
      await handleInspectUser(selectedDetails.user._id);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign task");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <Shield size={22} className="text-[#203e60]" /> User Management
        </h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Manage roles, account activation, and task assignments across the workspace
        </p>
      </div>

      {error && <p className="text-sm font-medium text-red-600">{error}</p>}
      {message && <p className="text-sm font-medium text-emerald-700">{message}</p>}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assigned Tasks</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u._id === (currentUser?._id || currentUser?.id);
                const isOnline = onlineUserIds.includes(u._id);
                return (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            isOnline ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                          title={isOnline ? "Online" : "Offline"}
                        />
                        <div>
                          <p className="font-semibold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold disabled:opacity-60"
                      >
                        <option value="member">Member</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {u.taskStats?.total || 0} total ({u.taskStats?.doing || 0} doing)
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleInspectUser(u._id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye size={13} /> Details
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(u)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                              u.isActive
                                ? "bg-red-50 text-red-700 hover:bg-red-100"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {u.isActive ? <UserX size={13} /> : <UserCheck size={13} />}
                            {u.isActive ? "Deactivate" : "Activate"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* User Details & Assigned Tasks Drawer */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          {!selectedDetails ? (
            <p className="py-12 text-center text-sm text-slate-400">
              Select a user to view details and manage assigned tasks.
            </p>
          ) : (
            <div>
              <h2 className="text-lg font-bold text-slate-900">{selectedDetails.user.name}</h2>
              <p className="text-xs text-slate-500">{selectedDetails.user.email}</p>
              <p className="mt-1 text-xs text-slate-600">
                {selectedDetails.user.jobTitle || "Team Member"} ·{" "}
                {selectedDetails.user.department || "Engineering"}
              </p>

              <form onSubmit={handleAssignTaskToSelected} className="mt-4 flex gap-2">
                <select
                  value={assignTaskId}
                  onChange={(e) => setAssignTaskId(e.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none"
                >
                  <option value="">Assign a task...</option>
                  {allTasks.map((t) => (
                    <option key={t._id} value={t._id}>
                      {t.title}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={!assignTaskId}
                  className="rounded-lg bg-[#203e60] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                >
                  Assign
                </button>
              </form>

              <h3 className="mb-2 mt-5 text-xs font-bold uppercase text-slate-500">
                Assigned Tasks ({selectedDetails.assignedTasks.length})
              </h3>
              <div className="max-h-72 space-y-2 overflow-y-auto">
                {selectedDetails.assignedTasks.length === 0 ? (
                  <p className="text-xs text-slate-400">No tasks assigned to this user.</p>
                ) : (
                  selectedDetails.assignedTasks.map((t) => (
                    <Link
                      key={t._id}
                      to={`/tasks/${t._id}`}
                      className="block rounded-lg border border-slate-200 p-3 hover:bg-slate-50"
                    >
                      <p className="text-sm font-semibold text-slate-800">{t.title}</p>
                      <div className="mt-1.5 flex gap-2">
                        <StatusBadge status={t.status} />
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

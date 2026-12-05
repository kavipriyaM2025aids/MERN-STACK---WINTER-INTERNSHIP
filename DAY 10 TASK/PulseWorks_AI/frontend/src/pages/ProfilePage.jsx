import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "../hooks/useAuth";
import { authService } from "../services/authService";
import { taskService } from "../services/taskService";
import { profileSchema } from "../utils/validators";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [assignedTasks, setAssignedTasks] = useState([]);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      department: user?.department || "",
      jobTitle: user?.jobTitle || "",
      currentPassword: "",
      newPassword: ""
    }
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name || "",
        department: user.department || "",
        jobTitle: user.jobTitle || "",
        currentPassword: "",
        newPassword: ""
      });
    }
    taskService.listAssignedTasks().then((d) => setAssignedTasks(d.tasks || [])).catch(() => {});
  }, [user, reset]);

  const onSubmit = async (values) => {
    setStatusMsg("");
    setErrorMsg("");
    try {
      const payload = {
        name: values.name,
        department: values.department,
        jobTitle: values.jobTitle
      };
      if (values.newPassword) {
        payload.currentPassword = values.currentPassword;
        payload.newPassword = values.newPassword;
      }
      const data = await authService.updateProfile(payload);
      setUser(data.user);
      setStatusMsg("Profile updated successfully.");
      reset({ ...values, currentPassword: "", newPassword: "" });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Profile update failed");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
            <p className="text-sm text-slate-500">
              {user?.email} · Role: <strong className="uppercase">{user?.role}</strong>
            </p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
            Active
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
            <input
              {...register("name")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Department</label>
              <input
                {...register("department")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Job Title</label>
              <input
                {...register("jobTitle")}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h2 className="mb-3 text-sm font-bold text-slate-800">Change Password (optional)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Current Password
                </label>
                <input
                  type="password"
                  {...register("currentPassword")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  New Password
                </label>
                <input
                  type="password"
                  {...register("newPassword")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
                />
                {errors.newPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.newPassword.message}</p>
                )}
              </div>
            </div>
          </div>

          {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}
          {statusMsg && <p className="text-sm text-emerald-700">{statusMsg}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#203e60] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142d49] disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save Profile"}
          </button>
        </form>
      </section>

      <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-base font-bold text-slate-900">
          My Assigned Tasks ({assignedTasks.length})
        </h2>
        <div className="space-y-2.5">
          {assignedTasks.length === 0 ? (
            <p className="text-xs text-slate-400">No tasks currently assigned to you.</p>
          ) : (
            assignedTasks.map((t) => (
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
      </aside>
    </div>
  );
}

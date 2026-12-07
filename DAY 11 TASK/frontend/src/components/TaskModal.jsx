import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { taskSchema } from "../utils/validators";
import { toDateInputValue } from "../utils/formatDate";
import { useAuth } from "../hooks/useAuth";

export function TaskModal({ open, onClose, onSubmit, initialTask = null, users = [], serverError = "" }) {
  const { user } = useAuth();
  const isEdit = Boolean(initialTask);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "To do",
      priority: "Medium",
      dueDate: "",
      assignedTo: ""
    }
  });

  useEffect(() => {
    if (open) {
      reset({
        title: initialTask?.title || "",
        description: initialTask?.description || "",
        status: initialTask?.status || "To do",
        priority: initialTask?.priority || "Medium",
        dueDate: toDateInputValue(initialTask?.dueDate),
        assignedTo: initialTask?.assignedTo?._id || initialTask?.assignedTo || ""
      });
    }
  }, [open, initialTask, reset]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 grid place-items-center overflow-y-auto bg-slate-900/40 p-4">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="my-6 w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">{isEdit ? "Edit Task" : "New Task"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
          <input
            {...register("title")}
            placeholder="e.g. Prepare Q4 report"
            className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none ${
              errors.title
                ? "border-red-500 focus:border-red-600"
                : "border-slate-300 focus:border-[#203e60]"
            }`}
          />
          {errors.title && <p className="mt-1 text-xs font-medium text-red-600">{errors.title.message}</p>}
        </div>

        <div className="mb-4">
          <label className="mb-1 block text-sm font-medium text-slate-700">Description</label>
          <textarea
            {...register("description")}
            rows={4}
            placeholder="Describe the task objectives and deliverables..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Status</label>
            <select
              {...register("status")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            >
              <option value="To do">To do</option>
              <option value="Doing">Doing</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Priority</label>
            <select
              {...register("priority")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Due date</label>
            <input
              type="date"
              {...register("dueDate")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            />
          </div>
        </div>

        {user?.role === "admin" && users.length > 0 && (
          <div className="mt-4">
            <label className="mb-1 block text-sm font-medium text-slate-700">Assign to</label>
            <select
              {...register("assignedTo")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#203e60]"
            >
              <option value="">Unassigned</option>
              {users.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
        )}

        {serverError && <p className="mt-3 text-sm text-red-600">{serverError}</p>}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#203e60] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142d49] disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Save task"}
          </button>
        </div>
      </form>
    </div>
  );
}

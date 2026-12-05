import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Paperclip,
  Sparkles,
  Trash2,
  Edit3,
  X,
  FileText,
  Send
} from "lucide-react";
import { taskService } from "../services/taskService";
import { aiService } from "../services/aiService";
import { userService } from "../services/userService";
import { API_ORIGIN, API_BASE_URL } from "../services/api";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { StatusBadge, PriorityBadge } from "../components/StatusBadge";
import { TaskModal } from "../components/TaskModal";
import { formatFileSize, formatFullDate } from "../utils/formatDate";

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { socket } = useSocket();

  const [task, setTask] = useState(null);
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState("");
  const [question, setQuestion] = useState("");
  const [qaAnswer, setQaAnswer] = useState(null);
  const [busySummary, setBusySummary] = useState(false);
  const [busyAsk, setBusyAsk] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [error, setError] = useState("");
  const [modalError, setModalError] = useState("");

  const loadTask = useCallback(async () => {
    try {
      setError("");
      const data = await taskService.getTask(id);
      setTask(data);
      if (data.aiSummary) setSummary(data.aiSummary);
    } catch (err) {
      setError(err.response?.data?.message || "Task not found or access denied");
    }
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  useEffect(() => {
    if (user?.role === "admin") {
      userService.listDirectory().then((d) => setUsers(d.users || [])).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleUpdated = (updated) => {
      if (updated?._id === id) setTask(updated);
    };
    const handleDeleted = (payload) => {
      if (payload?.id === id) navigate("/");
    };
    socket.on("task:updated", handleUpdated);
    socket.on("task:deleted", handleDeleted);
    return () => {
      socket.off("task:updated", handleUpdated);
      socket.off("task:deleted", handleDeleted);
    };
  }, [socket, id, navigate]);

  const handleStatusChange = async (status) => {
    try {
      setError("");
      const updated = await taskService.updateTask(id, { status });
      setTask(updated);
    } catch (err) {
      setError(err.response?.data?.message || "Status update failed");
    }
  };

  const handleAssignChange = async (assignedTo) => {
    try {
      setError("");
      const updated = await taskService.assignTask(id, assignedTo || null);
      setTask(updated);
    } catch (err) {
      setError(err.response?.data?.message || "Assignment failed");
    }
  };

  const handleEditSubmit = async (values) => {
    setModalError("");
    try {
      const updated = await taskService.updateTask(id, values);
      setTask(updated);
      setEditOpen(false);
    } catch (err) {
      setModalError(err.response?.data?.message || "Could not update task");
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await taskService.deleteTask(id);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Delete failed");
    }
  };

  const handleFileUpload = async (file) => {
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const updated = await taskService.uploadAttachment(id, file);
      setTask(updated);
    } catch (err) {
      setError(err.response?.data?.message || "File upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = async (attachmentId) => {
    try {
      setError("");
      const updated = await taskService.deleteAttachment(id, attachmentId);
      setTask(updated);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove attachment");
    }
  };

  const handleSummarize = async () => {
    setBusySummary(true);
    setError("");
    try {
      const data = await aiService.summarizeTask({
        taskId: task._id,
        title: task.title,
        description: task.description || task.title
      });
      setSummary(data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "AI summary failed");
    } finally {
      setBusySummary(false);
    }
  };

  const handleAskDocument = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setBusyAsk(true);
    setError("");
    try {
      const data = await aiService.askTaskDocuments({
        taskId: task._id,
        question: question.trim()
      });
      setQaAnswer(data);
    } catch (err) {
      setError(err.response?.data?.message || "Document Q&A failed");
    } finally {
      setBusyAsk(false);
    }
  };

  if (!task) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-600">
        {error || "Loading task details..."}
      </div>
    );
  }

  const attachments = task.attachments || [];

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <section className="min-w-0">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft size={16} /> Back to tasks
        </button>

        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{task.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <span className="text-xs text-slate-500">
                Due: {formatFullDate(task.dueDate)}
              </span>
              {task.createdBy?.name && (
                <span className="text-xs text-slate-500">· Created by {task.createdBy.name}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModalError("");
                setEditOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Edit3 size={14} /> Edit
            </button>
            {user?.role === "admin" && (
              <button
                type="button"
                onClick={handleDeleteTask}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        </div>

        {/* Status & Assignment Controls */}
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">
              Status
            </label>
            <select
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#203e60]"
            >
              <option value="To do">To do</option>
              <option value="Doing">Doing</option>
              <option value="Done">Done</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-400">
              Assigned To
            </label>
            {user?.role === "admin" ? (
              <select
                value={task.assignedTo?._id || ""}
                onChange={(e) => handleAssignChange(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#203e60]"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            ) : (
              <p className="py-1.5 text-sm font-medium text-slate-700">
                {task.assignedTo?.name || "Unassigned"}
              </p>
            )}
          </div>
        </div>

        {/* Description Card */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-500">
            Description
          </h2>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {task.description || "No description provided."}
          </p>
        </div>

        {/* Attachments Card (Mockup D) */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-slate-900">Attachments</h2>

          <div className="mb-4 space-y-2">
            {attachments.map((att) => {
              const viewUrl =
                att.storageType === "cloudinary"
                  ? att.url
                  : `${API_BASE_URL}/tasks/${task._id}/attachments/${att._id}/download`;
              return (
                <div
                  key={att._id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  <a
                    href={viewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-w-0 items-center gap-2 font-medium text-[#203e60] hover:underline"
                  >
                    <FileText size={16} className="shrink-0" />
                    <span className="truncate">{att.originalName}</span>
                    <span className="shrink-0 text-xs text-slate-400">
                      {formatFileSize(att.size)}
                    </span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleRemoveAttachment(att._id)}
                    className="ml-2 rounded p-1 text-red-500 hover:bg-red-50"
                    title="Remove attachment"
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}

            {attachments.length === 0 && task.attachment && (
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm">
                <a
                  href={
                    task.attachment.startsWith("http")
                      ? task.attachment
                      : `${API_ORIGIN}${task.attachment}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 font-medium text-[#203e60] hover:underline"
                >
                  <FileText size={16} />
                  <span>{task.attachment.split("/").pop()}</span>
                </a>
              </div>
            )}
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              handleFileUpload(file);
            }}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed p-7 text-sm transition ${
              dragActive
                ? "border-[#203e60] bg-blue-50 text-[#203e60]"
                : "border-slate-300 text-slate-500 hover:bg-slate-50"
            }`}
          >
            <Paperclip size={17} />
            {uploading
              ? "Uploading attachment..."
              : "Drop PNG / JPG / PDF here (max 5 MB)"}
            <input
              type="file"
              accept=".png,.jpg,.jpeg,.pdf"
              className="hidden"
              disabled={uploading}
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {error && <p className="mt-4 text-sm font-medium text-red-600">{error}</p>}
      </section>

      {/* Right Column: AI Summary & Ask your documents (Mockup D) */}
      <aside className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">AI summary</h2>
          <button
            type="button"
            onClick={handleSummarize}
            disabled={busySummary}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#203e60] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142d49] disabled:opacity-50"
          >
            <Sparkles size={16} />
            {busySummary ? "Summarising..." : "Summarise"}
          </button>

          {summary ? (
            <div className="mt-4 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700">
              {summary}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Generate a concise AI summary of this task using Gemini.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">Ask your documents</h2>
          <form onSubmit={handleAskDocument} className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Question"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#203e60]"
            />
            <button
              type="submit"
              disabled={busyAsk || !question.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#203e60] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#142d49] disabled:opacity-50"
            >
              <Send size={14} />
              {busyAsk ? "..." : "Ask"}
            </button>
          </form>

          {qaAnswer ? (
            <div className="mt-4 rounded-lg bg-slate-50 p-3">
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {qaAnswer.answer}
              </p>
              {qaAnswer.sources?.length > 0 && (
                <p className="mt-2 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
                  Sources: {qaAnswer.sources.join(", ")}
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Ask AI questions about this task and its uploaded PDF documents.
            </p>
          )}
        </div>
      </aside>

      <TaskModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        initialTask={task}
        users={users}
        serverError={modalError}
      />
    </div>
  );
}

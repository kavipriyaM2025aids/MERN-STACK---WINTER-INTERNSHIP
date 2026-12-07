import React, { useCallback, useEffect, useRef, useState } from "react";
import { Send, Users, Bell, CheckCheck, Hash } from "lucide-react";
import { chatService } from "../services/chatService";
import { userService } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatRelativeTime } from "../utils/formatDate";

export function ChatNotificationsPage() {
  const { user } = useAuth();
  const {
    socket,
    onlineUserIds,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead
  } = useSocket();

  const [teammates, setTeammates] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null); // null = workspace channel
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [typingUser, setTypingUser] = useState("");
  const [error, setError] = useState("");
  const endRef = useRef(null);

  const loadDirectory = useCallback(async () => {
    try {
      const data = await userService.listDirectory();
      setTeammates((data.users || []).filter((u) => u._id !== user?.id && u._id !== user?._id));
    } catch {
      // ignore
    }
  }, [user]);

  const loadMessages = useCallback(async () => {
    try {
      setError("");
      const data = await chatService.getMessages(selectedUser?._id || null);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load messages");
    }
  }, [selectedUser]);

  useEffect(() => {
    loadDirectory();
  }, [loadDirectory]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!socket) return undefined;

    const handleIncoming = (msg) => {
      const myId = user?._id || user?.id;
      const isWorkspaceMsg = msg.channel === "workspace" && !selectedUser;
      const isActiveDm =
        msg.channel === "direct" &&
        selectedUser &&
        ((msg.sender?._id === selectedUser._id && msg.recipient?._id === myId) ||
          (msg.sender?._id === myId && msg.recipient?._id === selectedUser._id));

      if (isWorkspaceMsg || isActiveDm) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]));
      }
    };

    const handleTyping = ({ name, isTyping }) => {
      setTypingUser(isTyping ? `${name} is typing...` : "");
    };

    socket.on("chat:message", handleIncoming);
    socket.on("chat:typing", handleTyping);
    return () => {
      socket.off("chat:message", handleIncoming);
      socket.off("chat:typing", handleTyping);
    };
  }, [socket, selectedUser, user]);

  const handleSend = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;

    setDraft("");
    setError("");

    if (socket?.connected) {
      socket.emit("chat:typing", { recipientId: selectedUser?._id || null, isTyping: false });
      socket.emit(
        "chat:send",
        { recipientId: selectedUser?._id || null, content },
        (ack) => {
          if (ack && !ack.ok) {
            setError(ack.message || "Message failed to send");
          }
        }
      );
    } else {
      try {
        const res = await chatService.sendMessage({
          channel: selectedUser ? "direct" : "workspace",
          recipientId: selectedUser?._id || null,
          content
        });
        if (res.message) setMessages((prev) => [...prev, res.message]);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to send message");
      }
    }
  };

  const handleTypingChange = (value) => {
    setDraft(value);
    if (socket?.connected) {
      socket.emit("chat:typing", {
        recipientId: selectedUser?._id || null,
        isTyping: Boolean(value.trim())
      });
    }
  };

  const myId = user?._id || user?.id;

  return (
    <div className="grid gap-6 xl:grid-cols-[260px_1fr_300px]">
      {/* Channels & Teammates */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
          <Users size={16} className="text-[#203e60]" /> Channels & Team
        </h2>

        <button
          type="button"
          onClick={() => setSelectedUser(null)}
          className={`mb-3 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition ${
            !selectedUser
              ? "bg-[#203e60] text-white"
              : "bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Hash size={15} /> Workspace General
        </button>

        <p className="mb-2 text-[11px] font-semibold uppercase text-slate-400">
          Direct Messages
        </p>

        <div className="space-y-1">
          {teammates.length === 0 ? (
            <p className="text-xs text-slate-400">No other active team members yet.</p>
          ) : (
            teammates.map((member) => {
              const isOnline = onlineUserIds.includes(member._id);
              const active = selectedUser?._id === member._id;
              return (
                <button
                  key={member._id}
                  type="button"
                  onClick={() => setSelectedUser(member)}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                    active
                      ? "bg-[#203e60] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="truncate font-medium">{member.name}</span>
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      isOnline ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                    title={isOnline ? "Online" : "Offline"}
                  />
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Active Chat Panel */}
      <section className="flex h-[560px] flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h1 className="text-base font-bold text-slate-900">
              {selectedUser ? selectedUser.name : "# Workspace General"}
            </h1>
            <p className="text-xs text-slate-500">
              {selectedUser
                ? onlineUserIds.includes(selectedUser._id)
                  ? "Online now"
                  : "Offline"
                : `${onlineUserIds.length} member(s) online`}
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-400">
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((m) => {
              const mine = (m.sender?._id || m.sender) === myId;
              return (
                <div
                  key={m._id}
                  className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                      mine
                        ? "bg-[#203e60] text-white"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {!mine && (
                      <p className="mb-0.5 text-[11px] font-bold text-slate-500">
                        {m.sender?.name || "User"}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap">{m.content}</p>
                  </div>
                  <span className="mt-1 text-[10px] text-slate-400">
                    {formatRelativeTime(m.createdAt)}
                  </span>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {typingUser && (
          <p className="px-5 pb-1 text-xs italic text-slate-400">{typingUser}</p>
        )}
        {error && <p className="px-5 pb-1 text-xs text-red-600">{error}</p>}

        <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-200 p-3">
          <input
            type="text"
            value={draft}
            onChange={(e) => handleTypingChange(e.target.value)}
            placeholder={
              selectedUser ? `Message ${selectedUser.name}...` : "Message workspace..."
            }
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#203e60]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#203e60] px-4 py-2 text-sm font-semibold text-white hover:bg-[#142d49] disabled:opacity-50"
          >
            <Send size={15} /> Send
          </button>
        </form>
      </section>

      {/* Notifications Center */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Bell size={16} className="text-[#203e60]" /> Notifications
            {unreadCount > 0 && (
              <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </h2>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline"
            >
              <CheckCheck size={14} /> Read all
            </button>
          )}
        </div>

        <div className="max-h-[490px] space-y-2 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">No notifications yet.</p>
          ) : (
            notifications.map((n) => (
              <div
                key={n._id}
                onClick={() => {
                  if (!n.isRead) markNotificationRead(n._id);
                }}
                className={`cursor-pointer rounded-lg border p-3 transition ${
                  n.isRead
                    ? "border-slate-100 bg-white"
                    : "border-blue-200 bg-blue-50/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-slate-800">{n.title}</p>
                  <span className="text-[10px] text-slate-400">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{n.message}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

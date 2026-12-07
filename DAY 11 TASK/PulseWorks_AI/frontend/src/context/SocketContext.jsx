import React, { createContext, useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { API_ORIGIN } from "../services/api";
import { notificationService } from "../services/notificationService";
import { chatService } from "../services/chatService";
import { useAuth } from "../hooks/useAuth";

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activities, setActivities] = useState([]);

  const refreshNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const data = await notificationService.getNotifications();
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch {
      // ignore transient fetch errors
    }
  }, [user]);

  const refreshActivities = useCallback(async () => {
    if (!user) return;
    try {
      const data = await chatService.getActivityFeed();
      setActivities(data.activities || []);
    } catch {
      // ignore transient fetch errors
    }
  }, [user]);

  const markNotificationRead = async (id) => {
    await notificationService.markRead(id);
    setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllNotificationsRead = async () => {
    await notificationService.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  useEffect(() => {
    if (!user) {
      setSocket((prev) => {
        prev?.disconnect();
        return null;
      });
      setConnected(false);
      setOnlineUserIds([]);
      setNotifications([]);
      setUnreadCount(0);
      setActivities([]);
      return undefined;
    }

    refreshNotifications();
    refreshActivities();

    const sock = io(API_ORIGIN, {
      withCredentials: true,
      transports: ["websocket", "polling"]
    });

    sock.on("connect", () => setConnected(true));
    sock.on("disconnect", () => setConnected(false));
    sock.on("users:online", (ids) => setOnlineUserIds(Array.isArray(ids) ? ids : []));

    sock.on("notification:new", (notif) => {
      setNotifications((prev) => [notif, ...prev].slice(0, 50));
      setUnreadCount((prev) => prev + 1);
    });

    sock.on("activity:new", (entry) => {
      setActivities((prev) => [entry, ...prev].slice(0, 25));
    });

    setSocket(sock);

    return () => {
      sock.disconnect();
      setConnected(false);
    };
  }, [user, refreshNotifications, refreshActivities]);

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        onlineUserIds,
        notifications,
        unreadCount,
        activities,
        refreshNotifications,
        refreshActivities,
        markNotificationRead,
        markAllNotificationsRead
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

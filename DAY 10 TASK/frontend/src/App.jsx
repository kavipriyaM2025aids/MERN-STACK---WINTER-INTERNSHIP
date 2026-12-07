import React, { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";
import { useAuth } from "./hooks/useAuth";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { TasksPage } from "./pages/TasksPage";
import { TaskDetailPage } from "./pages/TaskDetailPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ChatNotificationsPage } from "./pages/ChatNotificationsPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { ProfilePage } from "./pages/ProfilePage";
import { SettingsPage } from "./pages/SettingsPage";

function PublicOnlyLogin() {
  const { user, checking } = useAuth();
  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-sm text-slate-500">
        Loading PulseWorks...
      </div>
    );
  }
  return user ? <Navigate to="/" replace /> : <LoginPage />;
}

function AppRoutes() {
  const [globalSearch, setGlobalSearch] = useState("");

  return (
    <Routes>
      <Route path="/login" element={<PublicOnlyLogin />} />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout searchQuery={globalSearch} onSearchChange={setGlobalSearch} />
          </ProtectedRoute>
        }
      >
        <Route
          index
          element={
            <DashboardPage
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
            />
          }
        />
        <Route
          path="tasks"
          element={
            <TasksPage
              globalSearch={globalSearch}
              onGlobalSearchChange={setGlobalSearch}
            />
          }
        />
        <Route path="tasks/:id" element={<TaskDetailPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="chat" element={<ChatNotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route
          path="admin"
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <AppRoutes />
      </SocketProvider>
    </AuthProvider>
  );
}

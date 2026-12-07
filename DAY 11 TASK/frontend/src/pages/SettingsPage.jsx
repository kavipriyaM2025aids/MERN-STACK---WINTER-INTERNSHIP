import React, { useState } from "react";
import { ShieldCheck, BellRing, Cpu } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";

export function SettingsPage() {
  const { user } = useAuth();
  const { connected } = useSocket();

  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem("pulseworks_prefs");
      return saved
        ? JSON.parse(saved)
        : { emailAlerts: true, desktopPush: true, compactCards: false };
    } catch {
      return { emailAlerts: true, desktopPush: true, compactCards: false };
    }
  });
  const [savedBanner, setSavedBanner] = useState(false);

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    localStorage.setItem("pulseworks_prefs", JSON.stringify(next));
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-0.5 text-sm text-slate-500">
          Workspace preferences, notification controls, and security status
        </p>
      </div>

      {savedBanner && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">
          Preferences saved.
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
          <BellRing size={17} className="text-[#203e60]" /> Notification Preferences
        </h2>

        <div className="space-y-3">
          {[
            {
              key: "desktopPush",
              label: "Real-time task & chat notifications",
              desc: "Show live updates when tasks are assigned or messages arrive"
            },
            {
              key: "emailAlerts",
              label: "Daily task digest",
              desc: "Receive summary updates for upcoming deadlines"
            },
            {
              key: "compactCards",
              label: "Compact workspace layout",
              desc: "Condense spacing on task cards and activity lists"
            }
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-100 p-3 hover:bg-slate-50"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(prefs[item.key])}
                onChange={() => togglePref(item.key)}
                className="h-4 w-4 accent-[#203e60]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
            <ShieldCheck size={16} className="text-emerald-600" /> Security Posture
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600">
            <li>• Auth: JWT stored in HttpOnly cookie</li>
            <li>• Role: {user?.role?.toUpperCase()} (backend RBAC enforced)</li>
            <li>• Password hashing: bcrypt</li>
            <li>• Transport security: Helmet + CORS + Rate Limiting</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Cpu size={16} className="text-[#203e60]" /> Services Status
          </h3>
          <ul className="space-y-1.5 text-xs text-slate-600">
            <li>• Socket.IO channel: {connected ? "Connected" : "Reconnecting"}</li>
            <li>• AI engine: Gemini API (backend-proxied)</li>
            <li>• Storage: Multer + Cloudinary / Local fallback</li>
            <li>• Audit logger: Winston + MongoDB ActivityLog</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

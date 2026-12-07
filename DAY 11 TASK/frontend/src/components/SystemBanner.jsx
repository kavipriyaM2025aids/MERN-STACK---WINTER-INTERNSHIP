import React from "react";

export function SystemBanner({ connected }) {
  const mode = import.meta.env.MODE || "development";
  return (
    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-1.5 text-xs text-slate-600 md:px-8">
      <span className="font-medium">
        SystemBanner: <strong className="text-[#203e60]">PulseWorks AI</strong> | {mode}
      </span>
      {connected !== undefined && (
        <span className="inline-flex items-center gap-1.5 font-medium">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-emerald-500" : "bg-amber-400"
            }`}
          />
          {connected ? "Real-time connected" : "Connecting..."}
        </span>
      )}
    </div>
  );
}

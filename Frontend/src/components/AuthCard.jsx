import React from "react";

export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-[var(--bg-app)]">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] p-10 shadow-2xl backdrop-blur-xl">
        <div className="mb-4 text-center text-xl font-semibold tracking-[0.3em] text-[var(--color-accent)]">
          Nexus
        </div>
        <h1 className="mb-1 text-center text-xl font-bold text-[var(--text-app)]">{title}</h1>
        {subtitle && (
          <p className="mb-7 text-center text-sm text-[var(--text-muted)]">{subtitle}</p>
        )}
        {children}
      </div>
    </div>
  );
}

import React from "react";

const variants = {
  error: "bg-red-500/10 border border-red-500/30 text-red-500",
  success: "bg-emerald-500/10 border border-emerald-500/30 text-emerald-500",
};

export default function Alert({ type = "error", message }) {
  if (!message) return null;
  return (
    <div className={`rounded-lg px-4 py-2.5 mb-4 text-sm ${variants[type]}`}>
      {message}
    </div>
  );
}

import React from "react";

export default function Spinner({ size = 18 }) {
  return (
    <span
      className="inline-block rounded-full border-2 border-white/20 border-t-white animate-spin"
      style={{ width: size, height: size }}
    />
  );
}

"use client";
// A value with a copy button: ad names and ad links the owner pastes into Meta Ads Manager.
import { useState } from "react";

export function Copy({ label, value, wide = false }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`copy${wide ? " wide" : ""}`}>
      {label ? <span className="copy-label">{label}</span> : null}
      <code>{value}</code>
      <button
        type="button"
        className="pill-btn"
        onClick={() => {
          navigator.clipboard?.writeText(value);
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        }}
      >
        {done ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

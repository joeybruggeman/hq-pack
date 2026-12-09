"use client";
import { useFormStatus } from "react-dom";

// A form button that shows it is busy, so a tap on a phone never feels lost.
export function Submit({ children, className = "btn", disabled, title, name, value }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={disabled || pending} title={title} name={name} value={value} aria-busy={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}

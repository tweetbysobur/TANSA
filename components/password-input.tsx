"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState, type InputHTMLAttributes } from "react";

export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  return (
    <span className="password">
      <input aria-label={props.name === "current" ? "Current password" : props.name === "next" ? "New password" : "Password"} {...props} type={shown ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button type="button" aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} onClick={() => setShown(!shown)}>
        {shown ? <EyeOff size={22} strokeWidth={1.8} aria-hidden="true" /> : <Eye size={22} strokeWidth={1.8} aria-hidden="true" />}
      </button>
    </span>
  );
}

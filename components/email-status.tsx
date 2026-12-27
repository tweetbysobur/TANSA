"use client";
import { BadgeCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api.ts";
import { chime, readySound } from "../lib/chime.ts";

type Status = { email: string; verified: boolean; canSend: boolean };

/** Sits under the email field: verified, or a button that sends the link. */
export function EmailStatus({ email }: { email: string }) {
  const [status, setStatus] = useState<Status | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const check = useCallback(() => { api<Status>("/api/email").then(setStatus).catch(() => {}); }, []);
  // Check again when you come back from your mail app.
  useEffect(() => {
    check();
    setNote("");
    window.addEventListener("focus", check);
    return () => window.removeEventListener("focus", check);
  }, [email, check]);

  if (!status?.email || status.email !== email) return null;
  if (status.verified) return <p className="email-status"><BadgeCheck size={18} strokeWidth={1.8} aria-hidden="true" />Email verified</p>;
  if (!status.canSend) return null;

  async function send() {
    readySound();
    setBusy(true);
    try {
      await api("/api/email", { method: "POST" });
      setNote("Link sent. Check your inbox and spam folder.");
      chime();
    } catch (error) {
      setNote((error as Error).message);
      chime(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="email-status">
      <p role="status">{note || "Email not verified"}</p>
      <button type="button" className="button small line" disabled={busy} onClick={send}>{busy ? "Sending…" : "Send link"}</button>
    </div>
  );
}

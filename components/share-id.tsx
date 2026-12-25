"use client";
import { Share2 } from "lucide-react";
import { useState, type ReactNode } from "react";

/** Opens the phone's share sheet with your Tansa ID. Copies it where there is no share sheet. */
export function ShareId({ username, className, children = "Share my Tansa ID" }: { username: string; className: string; children?: ReactNode }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = `${location.origin}/?add=${encodeURIComponent(username)}`;
    const text = `Talk to me on Tansa. We each speak our own language. My Tansa ID is @${username}.`;
    try {
      if (navigator.share) return await navigator.share({ text, url });
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The share sheet was closed.
    }
  }

  return (
    <button type="button" className={className} onClick={share}>
      <Share2 size={20} strokeWidth={1.8} aria-hidden="true" />
      {copied ? "Invite copied" : children}
    </button>
  );
}

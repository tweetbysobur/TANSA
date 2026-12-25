"use client";
import { Copy } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { authClient } from "../lib/auth-client.ts";
import { ProfileFields } from "./ui.tsx";

export function YouForm({ name, username, language, gender, contactEmail }: { name: string; username: string; language: string; gender: string; contactEmail: string }) {
  const router = useRouter();
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const { error } = await authClient.updateUser(values);
    setNotice(error ? error.message ?? "Could not save. Try again." : "Saved");
    if (!error) router.refresh();
  }

  return (
    <main className="page">
      <h1>You</h1>
      <div className="row">
        <span className="main"><b>@{username}</b><span>Your Tansa ID. Give it to family.</span></span>
        <button className="button small line" onClick={async () => { await navigator.clipboard.writeText(username); setCopied(true); }}>
          <Copy size={16} strokeWidth={1.8} aria-hidden="true" />{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <form method="post" onSubmit={save} onChange={() => setNotice("")}>
        <label>Name<input name="name" defaultValue={name} maxLength={40} required /></label>
        <label>Email (optional)<input name="contactEmail" type="email" autoComplete="email" placeholder="you@gmail.com" defaultValue={contactEmail} maxLength={255} /></label>
        <ProfileFields language={language} gender={gender} />
        <button className="button">Save</button>
        {notice && <p role="status" className="soft center">{notice}</p>}
      </form>
    </main>
  );
}

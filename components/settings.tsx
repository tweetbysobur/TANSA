"use client";
import { Check, ChevronRight, Copy, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { api } from "../lib/api.ts";
import { authClient } from "../lib/auth-client.ts";
import { LANGUAGES, type Gender, type Language } from "../lib/languages.ts";
import { squarePhoto } from "../lib/photo.ts";
import { EmailStatus } from "./email-status.tsx";
import { PasswordInput } from "./password-input.tsx";
import { ShareId } from "./share-id.tsx";
import { useHome } from "./shell.tsx";
import { Avatar } from "./ui.tsx";

type Props = {
  name: string; username: string; language: Language; gender: Gender; contactEmail: string;
  photo: number | null; hasPassword: boolean;
};
type Note = { text: string; bad?: boolean };

export function Settings(me: Props) {
  const router = useRouter();
  const { load } = useHome();
  const [note, setNote] = useState<Note | null>(null);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [changing, setChanging] = useState(false);
  const [picking, setPicking] = useState(false);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!note || note.bad) return;
    const timer = setTimeout(() => setNote(null), 2500);
    return () => clearTimeout(timer);
  }, [note]);

  const saved = (text = "Saved") => { setNote({ text }); router.refresh(); load(); };
  const failed = (text = "Could not save. Try again.") => setNote({ text, bad: true });

  async function update(values: Record<string, string>) {
    const { error } = await authClient.updateUser(values);
    if (error) return failed(error.message);
    saved();
    return true;
  }

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const body = await squarePhoto(file).catch(() => { throw new Error("Could not read that image. Try another."); });
      await api("/api/avatar", { method: "PUT", headers: { "content-type": "image/jpeg" }, body });
      saved("Photo updated");
    } catch (problem) {
      failed((problem as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function pick(character: number) {
    try {
      await api("/api/avatar", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ character }) });
      setPicking(false);
      saved("Avatar updated");
    } catch (problem) {
      failed((problem as Error).message);
    }
  }

  async function removePhoto() {
    try {
      await api("/api/avatar", { method: "DELETE" });
      saved("Avatar reset");
    } catch (problem) {
      failed((problem as Error).message);
    }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (await update(Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>)) setDirty(false);
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { error } = await authClient.changePassword({
      currentPassword: String(form.get("current")), newPassword: String(form.get("next")), revokeOtherSessions: true,
    });
    if (error) return failed(error.message);
    setChanging(false);
    setNote({ text: "Password changed" });
  }

  return (
    <main className="page settings">
      <h1>Settings</h1>

      <section className="profile" aria-label="Your profile">
        <button className="photo" aria-label="Choose a photo" disabled={uploading} onClick={() => picker.current?.click()}>
          <Avatar username={me.username} photo={me.photo} size="large" />
        </button>
        <input ref={picker} type="file" accept="image/*" hidden onChange={upload} />
        <p className="display">{me.name}</p>
        <button className="handle" onClick={async () => { await navigator.clipboard.writeText(me.username); setCopied(true); }}>
          @{me.username}
          {copied ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : <Copy size={16} strokeWidth={1.8} aria-hidden="true" />}
          <span className="sr">{copied ? "Copied" : "Copy your Tansa ID"}</span>
        </button>
        <ShareId username={me.username} className="button share" />
        <div className="actions">
          <button className="button small line" disabled={uploading} onClick={() => picker.current?.click()}>
            {uploading ? "Uploading…" : "Upload photo"}
          </button>
          <button className="button small line" aria-expanded={picking} onClick={() => setPicking(!picking)}>Change avatar</button>
          {me.photo && <button className="button small line" disabled={uploading} onClick={removePhoto}>Reset</button>}
        </div>
        {picking && (
          <div className="choices" role="group" aria-label="Choose an avatar">
            {Array.from({ length: 12 }, (_, n) => (
              <button key={n} aria-label={`Avatar ${n + 1}`} onClick={() => pick(n)}>
                <img src={`/api/avatar/${encodeURIComponent(me.username)}?c=${n}`} alt="" />
              </button>
            ))}
          </div>
        )}
      </section>

      <h2>Profile</h2>
      <form method="post" className="group" onSubmit={saveProfile} onChange={() => setDirty(true)}>
        <label className="field"><span>Name</span><input name="name" defaultValue={me.name} maxLength={40} required autoComplete="name" /></label>
        <label className="field"><span>Email</span><input name="contactEmail" type="email" defaultValue={me.contactEmail} placeholder="Add your email" maxLength={255} autoComplete="email" /></label>
        {dirty && <button className="button">Save changes</button>}
        <EmailStatus email={me.contactEmail} />
      </form>

      <h2>Language and voice</h2>
      <div className="group">
        <label className="field">
          <span>I speak</span>
          <select defaultValue={me.language} onChange={(e) => update({ language: e.target.value })}>
            {Object.entries(LANGUAGES).map(([code, l]) => <option key={code} value={code}>{l.name}</option>)}
          </select>
        </label>
        <fieldset className="field">
          <legend className="sr">My translated voice</legend>
          <span aria-hidden="true">Voice</span>
          <span className="segment">
            {(["female", "male"] as const).map((gender) => (
              <label key={gender}>
                <input type="radio" name="gender" value={gender} defaultChecked={me.gender === gender} onChange={() => update({ gender })} />
                <span>{gender === "female" ? "Female" : "Male"}</span>
              </label>
            ))}
          </span>
        </fieldset>
      </div>
      <p className="hint">Family hear your translated messages in this voice.</p>

      {me.hasPassword && (
        <>
          <h2>Security</h2>
          <div className="group">
            <button className="field expander" aria-expanded={changing} onClick={() => setChanging(!changing)}>
              <span>Change password</span>
              <ChevronRight size={20} strokeWidth={1.8} aria-hidden="true" />
            </button>
          </div>
          {changing && (
            <form method="post" className="group" onSubmit={changePassword}>
              <label className="field"><span>Current</span><PasswordInput name="current" autoComplete="current-password" required autoFocus /></label>
              <label className="field"><span>New</span><PasswordInput name="next" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" required /></label>
              <button className="button">Update password</button>
            </form>
          )}
        </>
      )}

      <button className="button line out" onClick={async () => { await authClient.signOut(); location.assign("/signin"); }}>
        <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />Sign out
      </button>

      <p role="status" className={note ? (note.bad ? "toast bad" : "toast") : "sr"}>{note?.text}</p>
    </main>
  );
}

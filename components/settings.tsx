"use client";
import { Check, ChevronRight, CircleAlert, Copy, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { api } from "../lib/api.ts";
import { authClient } from "../lib/auth-client.ts";
import { chime, readySound } from "../lib/chime.ts";
import { LANGUAGES, type Gender, type Language } from "../lib/languages.ts";
import { squarePhoto } from "../lib/photo.ts";
import { SIGN_OUT, useConfirm, type Ask } from "./confirm.tsx";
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
  const [dirty, setDirty] = useState(false);
  const [changing, setChanging] = useState(false);
  const [picking, setPicking] = useState(false);
  const [language, setLanguage] = useState(me.language);
  const [gender, setGender] = useState(me.gender);
  const { confirm, ask: open } = useConfirm();
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.bad ? 6000 : 3500);
    return () => clearTimeout(timer);
  }, [note]);

  const ask = (question: Ask) => { setNote(null); open(question); };
  const tell = (text: string, bad = false) => { setNote({ text, bad }); chime(!bad); };
  const saved = (text: string) => { tell(text); router.refresh(); load(); };

  async function update(values: Record<string, string>, done: string) {
    const { error } = await authClient.updateUser(values);
    if (error) throw new Error(error.message);
    saved(done);
  }

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const body = await squarePhoto(file).catch(() => null);
    if (!body) return tell("Could not read that image. Try another.", true);
    const image = URL.createObjectURL(body);
    ask({
      title: "Use this photo?", text: "Everyone on Tansa will see it.", action: "Use photo", image, onClose: () => URL.revokeObjectURL(image),
      run: async () => { await api("/api/avatar", { method: "PUT", headers: { "content-type": "image/jpeg" }, body }); saved("Photo updated"); },
    });
  }

  const chooseAvatar = (character: number) => ask({
    title: "Use this avatar?", text: "Everyone on Tansa will see it.", action: "Use avatar", image: `/api/avatar/${encodeURIComponent(me.username)}?c=${character}`,
    run: async () => {
      await api("/api/avatar", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ character }) });
      setPicking(false);
      saved("Avatar updated");
    },
  });

  const resetPhoto = () => ask({
    title: "Go back to your first avatar?", text: "This removes the picture you use now.", action: "Reset", image: `/api/avatar/${encodeURIComponent(me.username)}?c=0`,
    run: async () => { await api("/api/avatar", { method: "DELETE" }); saved("Avatar reset"); },
  });

  const chooseLanguage = (next: Language) => ask({
    title: `Change your language to ${LANGUAGES[next].name}?`, text: `New messages will reach you in ${LANGUAGES[next].name}. Older messages stay as they are.`, action: "Change",
    run: async () => { await update({ language: next }, `You now speak ${LANGUAGES[next].name}`); setLanguage(next); },
  });

  const chooseVoice = (next: Gender) => ask({
    title: `Use the ${next} voice?`, text: "Others will hear your new translated messages in this voice.", action: "Change",
    run: async () => { await update({ gender: next }, `Voice changed to ${next}`); setGender(next); },
  });

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name")).trim(), contactEmail = String(form.get("contactEmail")).trim();
    const newName = name !== me.name, newEmail = contactEmail !== me.contactEmail;
    if (!newName && !newEmail) return setDirty(false);
    const changes = [
      newName && `Your name becomes ${name}.`,
      newEmail && (contactEmail ? `Your email becomes ${contactEmail}. You will need to verify it.` : "Your email will be removed."),
    ];
    ask({
      title: "Save these changes?", text: changes.filter(Boolean).join(" "), action: "Save",
      run: async () => {
        await update({ name, contactEmail }, newName && newEmail ? "Name and email updated" : newName ? "Name updated" : contactEmail ? "Email updated" : "Email removed");
        setDirty(false);
      },
    });
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    ask({
      title: "Change your password?", text: "Your other devices will be signed out.", action: "Change",
      run: async () => {
        const { error } = await authClient.changePassword({
          currentPassword: String(form.get("current")), newPassword: String(form.get("next")), revokeOtherSessions: true,
        });
        if (error) throw new Error(error.code === "INVALID_PASSWORD" ? "Your current password is not right." : error.message);
        setChanging(false);
        tell("Password changed");
      },
    });
  }

  const signOut = () => ask({ ...SIGN_OUT, run: async () => { await authClient.signOut(); location.assign("/"); } });

  return (
    <main className="page settings">
      <h1>Settings</h1>

      <section className="profile" aria-label="Your profile">
        <button className="photo" aria-label="Choose a photo" onClick={() => picker.current?.click()}>
          <Avatar username={me.username} photo={me.photo} size="large" />
        </button>
        <input ref={picker} type="file" accept="image/*" hidden onChange={choosePhoto} />
        <p className="display">{me.name}</p>
        <button className="handle" onClick={async () => { readySound(); await navigator.clipboard.writeText(me.username); setCopied(true); tell("Tansa ID copied"); }}>
          @{me.username}
          {copied ? <Check size={16} strokeWidth={2} aria-hidden="true" /> : <Copy size={16} strokeWidth={1.8} aria-hidden="true" />}
          <span className="sr">{copied ? "Copied" : "Copy your Tansa ID"}</span>
        </button>
        <ShareId username={me.username} className="button share" />
        <div className="actions">
          <Link className="button small line" href={`/people/${me.username}`}>View profile</Link>
          <button className="button small line" onClick={() => picker.current?.click()}>
            Upload photo
          </button>
          <button className="button small line" aria-expanded={picking} onClick={() => setPicking(!picking)}>Change avatar</button>
          {me.photo && <button className="button small line" onClick={resetPhoto}>Reset</button>}
        </div>
        {picking && (
          <div className="choices" role="group" aria-label="Choose an avatar">
            {Array.from({ length: 12 }, (_, n) => (
              <button key={n} aria-label={`Avatar ${n + 1}`} onClick={() => chooseAvatar(n)}>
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
          <select value={language} onChange={(e) => chooseLanguage(e.target.value as Language)}>
            {Object.entries(LANGUAGES).map(([code, l]) => <option key={code} value={code}>{l.name}</option>)}
          </select>
        </label>
        <fieldset className="field">
          <legend className="sr">My translated voice</legend>
          <span aria-hidden="true">Voice</span>
          <span className="segment">
            {(["female", "male"] as const).map((voice) => (
              <label key={voice}>
                <input type="radio" name="gender" value={voice} checked={gender === voice} onChange={() => chooseVoice(voice)} />
                <span>{voice === "female" ? "Female" : "Male"}</span>
              </label>
            ))}
          </span>
        </fieldset>
      </div>
      <p className="hint">Others hear your translated messages in this voice.</p>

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

      <button className="button line out" onClick={signOut}>
        <LogOut size={20} strokeWidth={1.8} aria-hidden="true" />Sign out
      </button>

      {confirm}
      <div role="status">
        {note && <p className={note.bad ? "toast bad" : "toast"}>{note.bad ? <CircleAlert size={20} aria-hidden="true" /> : <Check size={20} strokeWidth={2.6} aria-hidden="true" />}{note.text}</p>}
      </div>
    </main>
  );
}

"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { authClient } from "../lib/auth-client.ts";
import { PasswordInput } from "./password-input.tsx";
import { keepInvite } from "../lib/invite.ts";
import { ID_RULES, Logo, ProfileFields } from "./ui.tsx";

type Result = { error: { message?: string } | null };

function useForm(run: (values: Record<string, string>) => Promise<Result>) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // Before the script loads, a submit would be a plain browser request with the password in the address.
  const [ready, setReady] = useState(false);
  useEffect(() => { keepInvite(); setReady(true); }, []);
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const result = await run(values).catch(() => ({ error: { message: undefined } }));
    if (!result.error) return location.assign("/chats");
    setError(result.error.message ?? "Something went wrong. Try again.");
    setBusy(false);
  };
  return { error, ready, busy, onSubmit };
}

function Google() {
  return (
    <>
      <button type="button" className="button line" onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/chats", newUserCallbackURL: "/welcome" })}>
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.500c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.500 24 9.500z" />
          <path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z" />
          <path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z" />
          <path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      <p className="soft center">or use a username</p>
    </>
  );
}

// Shown only if the scripts are still not here after a few seconds.
const Waiting = ({ ready }: { ready: boolean }) =>
  ready ? null : <p className="soft center late" role="status">Slow connection, still loading. If the button stays faded, refresh the page.</p>;

const Agree = () => (
  <p className="soft center small">By continuing you agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy policy</Link>.</p>
);

export function SignUp({ google }: { google: boolean }) {
  const form = useForm(({ username, password, language, gender }) =>
    authClient.signUp.email({ name: username, username, email: `${username.toLowerCase()}@users.tansa.invalid`, password, language, gender }));
  return (
    <main className="entry">
      <Link href="/" aria-label="Tansa home"><Logo /></Link>
      <h1>Talk to family in <span className="accent">their language.</span></h1>
      {google && <Google />}
      <form method="post" onSubmit={form.onSubmit}>
        <label>Username<input name="username" autoComplete="username" placeholder="This becomes your Tansa ID" {...ID_RULES} /></label>
        <label>Password<PasswordInput name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} required /></label>
        <div className="pair"><ProfileFields /></div>
        {form.error && <p role="alert" className="error">{form.error}</p>}
        <button className="button" disabled={!form.ready || form.busy}>{form.busy ? "Creating…" : "Create account"}</button>
        <Waiting ready={form.ready} />
      </form>
      <p className="soft center">Have an account? <Link href="/signin">Sign in</Link></p>
      <Agree />
    </main>
  );
}

export function SignIn({ google }: { google: boolean }) {
  const form = useForm(({ username, password }) =>
    authClient.signIn.username({ username: username.trim().replace(/^@/, ""), password }));
  return (
    <main className="entry">
      <Link href="/" aria-label="Tansa home"><Logo /></Link>
      <h1>Welcome <span className="accent">back.</span></h1>
      {google && <Google />}
      <form method="post" onSubmit={form.onSubmit}>
        <label>Username<input name="username" autoComplete="username" autoCapitalize="none" required /></label>
        <label>Password<PasswordInput name="password" autoComplete="current-password" required /></label>
        {form.error && <p role="alert" className="error">{form.error}</p>}
        <button className="button" disabled={!form.ready || form.busy}>{form.busy ? "Signing in…" : "Sign in"}</button>
        <Waiting ready={form.ready} />
      </form>
      <p className="soft center">New here? <Link href="/join">Create account</Link></p>
      <Agree />
    </main>
  );
}

export function Welcome() {
  const form = useForm(({ username, language, gender }) => authClient.updateUser({ username, language, gender }));
  return (
    <main className="entry">
      <Link href="/" aria-label="Tansa home"><Logo /></Link>
      <h1>Pick your <span className="accent">Tansa ID.</span></h1>
      <p className="soft">Family use it to find you.</p>
      <form method="post" onSubmit={form.onSubmit}>
        <label>Username<input name="username" autoComplete="username" {...ID_RULES} /></label>
        <div className="pair"><ProfileFields /></div>
        {form.error && <p role="alert" className="error">{form.error}</p>}
        <button className="button" disabled={!form.ready || form.busy}>Continue</button>
        <Waiting ready={form.ready} />
      </form>
    </main>
  );
}

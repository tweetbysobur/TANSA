"use client";
import { useEffect, useRef, useState } from "react";
import { chime, readySound } from "../lib/chime.ts";

export type Ask = {
  title: string; text?: string; action: string; image?: string;
  /** Makes the change. Throw to show what went wrong and stay open. */
  run: () => Promise<unknown>;
  onClose?: () => void;
};

/** Asks before a change is made. Nothing happens until you say yes. */
export function useConfirm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  useEffect(() => { if (ask) dialog.current?.showModal(); }, [ask]);

  function open(next: Ask) { setProblem(""); setAsk(next); }
  function close() { if (!busy) dialog.current?.close(); }

  async function yes() {
    readySound();
    setBusy(true);
    setProblem("");
    try {
      await ask!.run();
      dialog.current?.close();
    } catch (error) {
      setProblem((error as Error).message || "Could not save. Try again.");
      chime(false);
    } finally {
      setBusy(false);
    }
  }

  const confirm = ask && (
    <dialog
      ref={dialog} className="confirm" aria-labelledby="confirm-title" aria-describedby={ask.text ? "confirm-text" : undefined}
      onCancel={(e) => busy && e.preventDefault()} onClose={() => { ask.onClose?.(); setAsk(null); }} onClick={(e) => e.target === dialog.current && close()}
    >
      <div>
        {ask.image && <img className="avatar large" src={ask.image} alt="" />}
        <h2 id="confirm-title">{ask.title}</h2>
        {ask.text && <p id="confirm-text">{ask.text}</p>}
        {problem && <p role="alert" className="error">{problem}</p>}
        <div className="answers">
          <button type="button" className="button line" disabled={busy} onClick={close}>Cancel</button>
          <button type="button" className="button" disabled={busy} onClick={yes}>{busy ? "One moment…" : ask.action}</button>
        </div>
      </div>
    </dialog>
  );
  return { confirm, ask: open };
}

export const SIGN_OUT = { title: "Sign out of Tansa?", text: "You can sign back in at any time.", action: "Sign out" };

"use client";
import Link from "next/link";
import { useState } from "react";
import { postJson } from "../lib/api.ts";

// A button, not an automatic check: mail scanners open links and would use them up.
export function ConfirmEmail() {
  const [state, setState] = useState<"ask" | "busy" | "done">("ask");
  const [problem, setProblem] = useState("");

  async function confirm() {
    setState("busy");
    setProblem("");
    try {
      await postJson("/api/email/confirm", { token: new URLSearchParams(location.search).get("token") });
      setState("done");
    } catch (error) {
      setProblem((error as Error).message);
      setState("ask");
    }
  }

  if (state === "done") return <><h1>Email <span className="accent">verified.</span></h1><Link className="button" href="/chats">Open Tansa</Link></>;
  return (
    <>
      <h1>Verify your <span className="accent">email.</span></h1>
      {problem && <p role="alert" className="error">{problem}</p>}
      <button className="button" onClick={confirm} disabled={state === "busy"}>Confirm my email</button>
    </>
  );
}

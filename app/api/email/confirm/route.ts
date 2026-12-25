import { confirm } from "../../../../lib/verify.ts";

// No sign-in: the link is often opened in the mail app's own browser. The token is the proof.
export async function POST(request: Request) {
  const token = (await request.json().catch(() => null))?.token;
  if (typeof token !== "string" || !(await confirm(token))) {
    return Response.json({ error: "This link has expired or was already used. Send a new one from Settings." }, { status: 400 });
  }
  return Response.json({ ok: true });
}

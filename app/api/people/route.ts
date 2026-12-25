import { connect, decline, findPerson, relation } from "../../../lib/chat.ts";
import { Fail, route } from "../../../lib/http.ts";

// Exact Tansa ID only, so nobody can browse the member list.
export const GET = route(async (me, request) => {
  const peer = await findPerson(new URL(request.url).searchParams.get("id") ?? "");
  if (!peer) throw new Fail(404, "Nobody has that Tansa ID.");
  if (peer.id === me.id) throw new Fail(400, "That is your own Tansa ID.");
  const { username, name, language } = peer;
  return { username, name, language, relation: await relation(me, peer) };
});

export const POST = route(async (me, request) => {
  const body = await request.json().catch(() => null);
  const peer = typeof body?.username === "string" ? await findPerson(body.username) : null;
  if (!peer) throw new Fail(404, "Nobody has that Tansa ID.");
  if (body.action === "connect") await connect(me, peer);
  else if (body.action === "decline") await decline(me, peer);
  else throw new Fail(400, "Bad request.");
  return { relation: await relation(me, peer) };
});

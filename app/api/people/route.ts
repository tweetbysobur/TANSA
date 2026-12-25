import { connect, decline, directory, findPerson, relation } from "../../../lib/chat.ts";
import { Fail, route } from "../../../lib/http.ts";

// Every signed-in person can see who else has an account.
export const GET = route(async (me, request) => directory(me, new URL(request.url).searchParams.get("q") ?? ""));

export const POST = route(async (me, request) => {
  const body = await request.json().catch(() => null);
  const peer = typeof body?.username === "string" ? await findPerson(body.username) : null;
  if (!peer) throw new Fail(404, "Nobody has that Tansa ID.");
  if (body.action === "connect") await connect(me, peer);
  else if (body.action === "decline") await decline(me, peer);
  else throw new Fail(400, "Bad request.");
  return { relation: await relation(me, peer) };
});

import { MAX_PHOTO, removePhoto, saveCharacter, savePhoto } from "../../../lib/avatar.ts";
import { CHOICES, choice } from "../../../lib/character.ts";
import { Fail, route } from "../../../lib/http.ts";

export const PUT = route(async (me, request) => {
  if (request.headers.get("content-type")?.startsWith("application/json")) {
    const n = (await request.json().catch(() => null))?.character;
    if (!Number.isInteger(n) || n < 0 || n >= CHOICES) throw new Fail(400, "Bad request.");
    await saveCharacter(me.id, choice(me.username, n));
    return { ok: true };
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO) throw new Fail(413, "That photo is too large.");
  await savePhoto(me.id, Buffer.from(await request.arrayBuffer()));
  return { ok: true };
});

export const DELETE = route(async (me) => {
  await removePhoto(me.id);
  return { ok: true };
});

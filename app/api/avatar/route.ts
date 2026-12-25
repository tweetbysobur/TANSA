import { MAX_PHOTO, removePhoto, savePhoto } from "../../../lib/avatar.ts";
import { Fail, route } from "../../../lib/http.ts";

export const PUT = route(async (me, request) => {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_PHOTO) throw new Fail(413, "That photo is too large.");
  await savePhoto(me.id, Buffer.from(await request.arrayBuffer()));
  return { ok: true };
});

export const DELETE = route(async (me) => {
  await removePhoto(me.id);
  return { ok: true };
});

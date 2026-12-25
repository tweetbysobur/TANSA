import { loadPhoto } from "../../../../lib/avatar.ts";
import { CHOICES, character, choice } from "../../../../lib/character.ts";
import { findPerson } from "../../../../lib/chat.ts";
import { Fail, route } from "../../../../lib/http.ts";

export const GET = route<{ params: Promise<{ username: string }> }>(async (me, request, { params }) => {
  const { username } = await params;
  // Previews of your own choices in Settings.
  const preview = new URL(request.url).searchParams.get("c");
  if (preview !== null) {
    const n = Number(preview);
    if (!Number.isInteger(n) || n < 0 || n >= CHOICES) throw new Fail(404, "Not found.");
    return new Response(choice(me.username, n), { headers: { "content-type": "image/svg+xml", "cache-control": "private, max-age=86400" } });
  }
  const photo = await loadPhoto(username);
  if (!photo && !(await findPerson(username))) throw new Fail(404, "Not found.");
  return new Response(photo ? new Uint8Array(photo) : character(username.toLowerCase()), {
    headers: { "content-type": photo && photo[0] === 0xff ? "image/jpeg" : "image/svg+xml", "cache-control": "private, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
  });
});

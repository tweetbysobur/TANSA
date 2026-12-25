import { loadPhoto } from "../../../../lib/avatar.ts";
import { Fail, route } from "../../../../lib/http.ts";

export const GET = route<{ params: Promise<{ username: string }> }>(async (_me, _request, { params }) => {
  const photo = await loadPhoto((await params).username);
  if (!photo) throw new Fail(404, "Not found.");
  return new Response(new Uint8Array(photo), {
    headers: { "content-type": "image/jpeg", "cache-control": "private, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
  });
});

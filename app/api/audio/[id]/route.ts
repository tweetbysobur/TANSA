import { loadAudio } from "../../../../lib/chat.ts";
import { Fail, route } from "../../../../lib/http.ts";

export const GET = route<{ params: Promise<{ id: string }> }>(async (me, request, { params }) => {
  const id = Number((await params).id);
  const side = new URL(request.url).searchParams.get("side") === "translated" ? "translated" : "original";
  const audio = Number.isSafeInteger(id) ? await loadAudio(me, id, side) : null;
  if (!audio) throw new Fail(404, "Not found.");
  const total = audio.data.length;
  const headers: Record<string, string> = {
    "content-type": audio.mime, "accept-ranges": "bytes", "cache-control": "private, max-age=86400", "x-content-type-options": "nosniff",
  };
  // Safari plays audio only from servers that answer range requests.
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && Number(range[1]) < total) {
    const start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), total - 1) : total - 1;
    headers["content-range"] = `bytes ${start}-${end}/${total}`;
    return new Response(new Uint8Array(audio.data.subarray(start, end + 1)), { status: 206, headers });
  }
  return new Response(new Uint8Array(audio.data), { headers });
});

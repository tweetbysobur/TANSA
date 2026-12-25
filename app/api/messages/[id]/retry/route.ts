import { after } from "next/server";
import { claimRetry, prepare } from "../../../../../lib/chat.ts";
import { Fail, route } from "../../../../../lib/http.ts";

export const maxDuration = 60;

export const POST = route<{ params: Promise<{ id: string }> }>(async (me, _request, { params }) => {
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) throw new Fail(404, "Not found.");
  if (await claimRetry(me, id)) after(() => prepare(id));
  return { ok: true };
});

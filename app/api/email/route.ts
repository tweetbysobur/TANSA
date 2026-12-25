import { route } from "../../../lib/http.ts";
import { canSendEmail, isVerified, sendLink } from "../../../lib/verify.ts";

export const GET = route(async (me) => ({ email: me.contactEmail, verified: await isVerified(me), canSend: canSendEmail() }));

export const POST = route(async (me) => {
  await sendLink(me);
  return { ok: true };
});

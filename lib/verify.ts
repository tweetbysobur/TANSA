import { createHash, randomBytes } from "node:crypto";
import { query } from "./db.ts";
import { Fail } from "./http.ts";
import type { Me } from "./session.ts";

export const canSendEmail = () => Boolean(process.env.RESEND_API_KEY);
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/** Verified by opening our link, or already verified by Google. */
export async function isVerified(me: Me) {
  if (!me.contactEmail) return false;
  const rows = await query(
    `select 1 from "user" where id = $1 and "emailVerified" and lower(email) = lower($2)
     union all select 1 from email_check where user_id = $1 and verified_at is not null and lower(email) = lower($2)`,
    [me.id, me.contactEmail],
  );
  return rows.length > 0;
}

export async function sendLink(me: Me) {
  if (!canSendEmail()) throw new Fail(503, "Email is not set up yet.");
  if (!me.contactEmail) throw new Fail(400, "Add an email first.");
  if (await isVerified(me)) return;
  const token = randomBytes(32).toString("base64url");
  // One link a minute and five a day, so nobody can use Tansa to flood an inbox.
  const rows = await query(
    `insert into email_check as c (user_id, email, token_hash, expires_at) values ($1, $2, $3, now() + interval '1 hour')
     on conflict (user_id) do update set email = excluded.email, token_hash = excluded.token_hash, expires_at = excluded.expires_at,
       verified_at = null, sent_at = now(), sends = case when c.sent_at < now() - interval '1 day' then 1 else c.sends + 1 end
     where c.sent_at < now() - interval '1 minute' and (c.sends < 5 or c.sent_at < now() - interval '1 day')
     returning 1`,
    [me.id, me.contactEmail, hash(token)],
  );
  if (!rows.length) throw new Fail(429, "We sent a link recently. Check your inbox or try again later.");

  const link = `${process.env.BETTER_AUTH_URL}/verify?token=${token}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "Tansa <no-reply@abdulsobur.xyz>",
      to: me.contactEmail,
      subject: "Verify your email for Tansa",
      text: `Open this link to verify your email for your Tansa account @${me.username}:\n\n${link}\n\nIt works once and expires in one hour. If you did not ask for this, ignore this email.`,
    }),
  });
  if (!response.ok) {
    console.error("email send failed", response.status, await response.text());
    await query("update email_check set sent_at = now() - interval '1 minute', sends = sends - 1 where user_id = $1", [me.id]);
    throw new Fail(502, "Could not send the email. Try again.");
  }
}

/** Works once. Only counts if the account still has the address the link was sent to. */
export async function confirm(token: string) {
  const rows = await query(
    `update email_check c set verified_at = now(), token_hash = null from "user" u
     where u.id = c.user_id and c.token_hash = $1 and c.expires_at > now() and lower(u."contactEmail") = lower(c.email)
     returning 1`,
    [hash(token)],
  );
  return rows.length > 0;
}

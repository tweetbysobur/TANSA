import { query } from "./db.ts";
import { Fail } from "./http.ts";

// The browser crops and shrinks every photo to a small JPEG before upload.
export const MAX_PHOTO = 200 * 1024;

/** Changes whenever the photo does, so it can sit in the image address and be cached for good. */
export const PHOTO_VERSION = (alias: string) => `floor(extract(epoch from ${alias}.updated_at) * 1000)::bigint`;

export async function savePhoto(userId: string, data: Buffer) {
  if (data.length > MAX_PHOTO) throw new Fail(413, "That photo is too large.");
  if (data[0] !== 0xff || data[1] !== 0xd8 || data[2] !== 0xff) throw new Fail(415, "That file is not a photo.");
  await query(
    "insert into avatar (user_id, data) values ($1, $2) on conflict (user_id) do update set data = excluded.data, updated_at = now()",
    [userId, data],
  );
}

/** A chosen character is stored like a photo. Only the server draws it, so uploads stay JPEG only. */
export async function saveCharacter(userId: string, svg: string) {
  await query(
    "insert into avatar (user_id, data) values ($1, $2) on conflict (user_id) do update set data = excluded.data, updated_at = now()",
    [userId, Buffer.from(svg)],
  );
}

export async function removePhoto(userId: string) {
  await query("delete from avatar where user_id = $1", [userId]);
}

export async function loadPhoto(username: string) {
  const rows = await query<{ data: Buffer }>(
    `select a.data from avatar a join "user" u on u.id = a.user_id where u.username = $1`, [username.toLowerCase()],
  );
  return rows[0]?.data ?? null;
}

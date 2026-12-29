import { redirect } from "next/navigation";
import { Settings } from "../../../components/settings.tsx";
import { PHOTO_VERSION } from "../../../lib/avatar.ts";
import { myLanguages } from "../../../lib/chat.ts";
import { query } from "../../../lib/db.ts";
import { getMe } from "../../../lib/session.ts";

export default async function Page() {
  const me = await getMe();
  if (!me) redirect("/");
  const [extra] = await query<{ photo: number | null; hasPassword: boolean }>(
    `select (select ${PHOTO_VERSION("a")} from avatar a where a.user_id = $1) as photo,
       exists (select 1 from account where "userId" = $1 and "providerId" = 'credential') as "hasPassword"`,
    [me.id],
  );
  return <Settings {...me} {...extra} languages={await myLanguages(me)} />;
}

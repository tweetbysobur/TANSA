import { redirect } from "next/navigation";
import { Welcome } from "../../components/auth-forms.tsx";
import { getMe, getSession } from "../../lib/session.ts";

export default async function Page() {
  if (!(await getSession())) redirect("/");
  if (await getMe()) redirect("/chats");
  return <Welcome />;
}

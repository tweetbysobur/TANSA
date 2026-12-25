import { redirect } from "next/navigation";
import { SignIn } from "../../components/auth-forms.tsx";
import { googleEnabled } from "../../lib/auth.ts";
import { getSession } from "../../lib/session.ts";

export default async function Page() {
  if (await getSession()) redirect("/chats");
  return <SignIn google={googleEnabled} />;
}

import { redirect } from "next/navigation";
import { SignUp } from "../components/auth-forms.tsx";
import { googleEnabled } from "../lib/auth.ts";
import { USERNAME } from "../lib/invite.ts";
import { getSession } from "../lib/session.ts";

export default async function Page({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  if (await getSession()) {
    const { add } = await searchParams;
    redirect(add && USERNAME.test(add) ? `/people?id=${add}` : "/chats");
  }
  return <SignUp google={googleEnabled} />;
}

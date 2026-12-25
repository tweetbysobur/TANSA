import { redirect } from "next/navigation";
import { YouForm } from "../../../components/you-form.tsx";
import { getMe } from "../../../lib/session.ts";

export default async function Page() {
  const me = await getMe();
  if (!me) redirect("/");
  return <YouForm name={me.name} username={me.username} language={me.language} gender={me.gender} contactEmail={me.contactEmail} />;
}

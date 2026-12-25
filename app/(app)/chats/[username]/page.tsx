import { redirect } from "next/navigation";
import { ChatView } from "../../../../components/chat.tsx";
import { getMe } from "../../../../lib/session.ts";

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const me = await getMe();
  if (!me) redirect("/");
  return <ChatView username={decodeURIComponent((await params).username)} language={me.language} />;
}

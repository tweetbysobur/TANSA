import { redirect } from "next/navigation";
import { ChatView } from "../../../../components/chat.tsx";
import { getMe } from "../../../../lib/session.ts";

export default async function Page({ params, searchParams }: { params: Promise<{ username: string }>; searchParams: Promise<{ m?: string }> }) {
  const me = await getMe();
  if (!me) redirect("/");
  const username = decodeURIComponent((await params).username);
  return <ChatView key={username} username={username} language={me.language} target={Number((await searchParams).m) || null} />;
}

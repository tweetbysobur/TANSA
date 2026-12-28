import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Profile } from "../../../../components/profile.tsx";
import { getMe } from "../../../../lib/session.ts";

export const metadata: Metadata = { title: "Profile, Tansa", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ username: string }> }) {
  const username = decodeURIComponent((await params).username);
  const me = await getMe();
  if (!me) redirect(`/?add=${encodeURIComponent(username)}`);
  return <Profile key={username} username={username} language={me.language} />;
}

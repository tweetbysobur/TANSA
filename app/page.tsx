import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Landing } from "../components/landing.tsx";
import { USERNAME } from "../lib/invite.ts";
import { getSession } from "../lib/session.ts";

const title = "Tansa. Speak yours, they hear theirs.";
const description = "A chat app that turns your voice or text into your family's language. English and 10 Indian languages.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, images: "/og.jpg" },
  twitter: { card: "summary_large_image" },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ add?: string }> }) {
  const { add } = await searchParams;
  const invite = add && USERNAME.test(add) ? add : null;
  // The landing page opens for everyone, even if the account check is down.
  const signedIn = !!(await getSession().catch(() => null));
  // An invite link goes straight to that person, or to sign up.
  if (invite) redirect(signedIn ? `/people?id=${invite}` : `/join?add=${invite}`);
  return <Landing signedIn={signedIn} />;
}

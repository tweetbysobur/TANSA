import { headers } from "next/headers";
import { auth } from "./auth.ts";
import { isGender, isLanguage, type Gender, type Language } from "./languages.ts";

export interface Me { id: string; name: string; username: string; language: Language; gender: Gender; contactEmail: string }

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** The signed-in person, or null until they have a Tansa ID and a language. */
export async function getMe(): Promise<Me | null> {
  const user = (await getSession())?.user;
  if (!user?.username || !isLanguage(user.language) || !isGender(user.gender)) return null;
  return { id: user.id, name: user.name, username: user.username, language: user.language, gender: user.gender, contactEmail: user.contactEmail ?? "" };
}

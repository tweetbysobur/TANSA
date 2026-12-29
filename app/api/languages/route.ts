import { saveLanguages } from "../../../lib/chat.ts";
import { Fail, route } from "../../../lib/http.ts";
import { isLanguage } from "../../../lib/languages.ts";

/** Every language this person speaks. The first is the main one. */
export const PUT = route(async (me, request) => {
  const body = await request.json().catch(() => null);
  const list: unknown = body?.languages;
  if (!Array.isArray(list) || !list.length || !list.every(isLanguage)) throw new Fail(400, "Choose a language.");
  const languages = [...new Set(list)];
  await saveLanguages(me, languages);
  return { languages };
});

import type { Gender, Language } from "./languages.ts";

export interface Speech {
  hear(audio: Buffer, mimeType: string, mode: "transcribe" | "translate", language: Language): Promise<string>;
  translate(text: string, from: Language, to: Language, gender: Gender): Promise<string>;
  speak(text: string, language: Language, gender: Gender): Promise<Buffer>;
}

/** Saaras: what the sender said in their language, plus English, which every translation goes through. */
export async function hearNote(speech: Speech, audio: Buffer, mimeType: string, language: Language) {
  if (language === "en-IN") {
    const original = await speech.hear(audio, mimeType, "transcribe", language);
    return { original, english: original };
  }
  const [original, english] = await Promise.all([
    speech.hear(audio, mimeType, "transcribe", language),
    speech.hear(audio, mimeType, "translate", language),
  ]);
  return { original, english };
}

/** Mayura translates to and from English only, so other pairs take two steps. */
export async function translateFor(
  speech: Speech,
  note: { original: string; english: string | null; language: Language; gender: Gender },
  to: Language,
) {
  if (note.language === to) return note.original;
  const english =
    note.language === "en-IN" ? note.original : (note.english ?? (await speech.translate(note.original, note.language, "en-IN", note.gender)));
  return to === "en-IN" ? english : speech.translate(english, "en-IN", to, note.gender);
}

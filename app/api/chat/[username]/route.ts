import { after } from "next/server";
import { addMessage, checkLimit, earlier, messages, openChat, pickLanguage, prepare } from "../../../../lib/chat.ts";
import { GREETINGS, isGreeting } from "../../../../lib/greetings.ts";
import { Fail, route } from "../../../../lib/http.ts";
import { isLanguage } from "../../../../lib/languages.ts";
import { speech } from "../../../../lib/sarvam.ts";
import { hearNote, translateFor, writeIn } from "../../../../lib/translate.ts";

export const maxDuration = 60;

type Context = { params: Promise<{ username: string }> };
const AUDIO = ["audio/webm", "audio/mp4", "audio/ogg", "audio/wav", "audio/mpeg"];
const MAX_AUDIO = 2 * 1024 * 1024;

export const GET = route<Context>(async (user, request, { params }) => {
  const { me, peer } = await openChat(user, (await params).username);
  const search = new URL(request.url).searchParams;
  const before = Number(search.get("before")), from = Number(search.get("from"));
  if (Number.isSafeInteger(before) && before > 0) return earlier(me, peer, before, Number.isSafeInteger(from) && from > 0 ? from : null);
  const { id: _id, ...person } = peer;
  return { peer: person, language: me.language, messages: await messages(me, peer) };
});

/** Choose the language you use in this chat. */
export const PUT = route<Context>(async (user, request, { params }) => {
  const { me, peer } = await openChat(user, (await params).username);
  const language: unknown = (await request.json().catch(() => null))?.language;
  if (!isLanguage(language)) throw new Fail(400, "Choose a language.");
  await pickLanguage(me, peer, language);
  return { language };
});

export const POST = route<Context>(async (user, request, { params }) => {
  const { me, peer } = await openChat(user, (await params).username);
  // The language on the sender's screen when they pressed send.
  const language = new URL(request.url).searchParams.get("language");
  if (isLanguage(language)) me.language = language;
  await checkLimit(me);
  const mime = (request.headers.get("content-type") ?? "").split(";")[0];
  let id: number, say = false; // say: we wrote the sender's side too, so give it a voice
  if (mime === "application/json") {
    const body = await request.json().catch(() => null);
    const greeting: unknown = body?.greeting;
    if (isGreeting(greeting)) {
      const english = GREETINGS[greeting];
      const original = await translateFor(speech, { original: english, english, language: "en-IN", gender: me.gender }, me.language);
      id = await addMessage(me, peer, { original, english });
      after(() => prepare(id, me.language !== "en-IN"));
      return { messages: await messages(me, peer) };
    }
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    if (!text) throw new Fail(400, "Write a message first.");
    if (text.length > 500) throw new Fail(400, "Keep it under 500 characters.");
    const written = await writeIn(speech, text, me.language, me.gender).catch((error) => {
      console.error("write failed", error.statusCode, error.message);
      return null; // send it as typed
    });
    say = Boolean(written);
    id = await addMessage(me, peer, written ?? { original: text, english: null });
  } else {
    if (!AUDIO.includes(mime)) throw new Fail(415, "This audio format is not supported.");
    if (Number(request.headers.get("content-length") ?? 0) > MAX_AUDIO) throw new Fail(413, "That note is too large.");
    const data = Buffer.from(await request.arrayBuffer());
    if (!data.length || data.length > MAX_AUDIO) throw new Fail(400, "Record a note of up to 29 seconds.");
    const heard = await hearNote(speech, data, mime, me.language).catch((error) => {
      console.error("hear failed", error.statusCode, error.message);
      throw new Fail(502, "Could not process your note. Try again.");
    });
    if (!heard.original) throw new Fail(422, "No speech heard. Try again.");
    id = await addMessage(me, peer, heard, { mime, data });
  }
  after(() => prepare(id, say));
  return { messages: await messages(me, peer) };
});

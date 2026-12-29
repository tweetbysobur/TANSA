import assert from "node:assert/strict";
import { test } from "node:test";
import { hearNote, translateFor, writeIn, type Speech } from "../lib/translate.ts";

const speech: Speech = {
  hear: async (_audio, _mime, mode, language) => `${mode}:${language}`,
  translate: async (text, from, to) => `${to}(${text})`,
  identify: async (text) => (text === "hey bro" ? "en-IN" : "hi-IN"),
  speak: async () => Buffer.from(""),
};
const note = { original: "x", english: null, gender: "female" as const };

test("translates through English and skips needless steps", async () => {
  assert.equal(await translateFor(speech, { ...note, language: "ta-IN" }, "ta-IN"), "x");
  assert.equal(await translateFor(speech, { ...note, language: "en-IN" }, "hi-IN"), "hi-IN(x)");
  assert.equal(await translateFor(speech, { ...note, language: "ta-IN" }, "en-IN"), "en-IN(x)");
  assert.equal(await translateFor(speech, { ...note, language: "ta-IN" }, "hi-IN"), "hi-IN(en-IN(x))");
  assert.equal(await translateFor(speech, { ...note, language: "ta-IN", english: "e" }, "hi-IN"), "hi-IN(e)");
});

test("hears a note in the speaker's language and in English", async () => {
  assert.deepEqual(await hearNote(speech, Buffer.from(""), "audio/webm", "hi-IN"), { original: "transcribe:hi-IN", english: "translate:hi-IN" });
});

test("writes typed English in the language picked for the chat", async () => {
  assert.deepEqual(await writeIn(speech, "hey bro", "od-IN", "male"), { original: "od-IN(hey bro)", english: "hey bro" });
  // The detector is wrong about "hi", but Mayura leaves it as it is.
  const plain: Speech = { ...speech, translate: async (text, _from, to) => (to === "en-IN" ? "Hi." : "ନମସ୍କାର") };
  assert.deepEqual(await writeIn(plain, "hi", "od-IN", "male"), { original: "ନମସ୍କାର", english: "hi" });
  assert.equal(await writeIn(speech, "tame kemiti achha", "od-IN", "male"), null);
  assert.equal(await writeIn(speech, "ମୁଁ ଭଲ ଅଛି", "od-IN", "male"), null);
  assert.equal(await writeIn(speech, "hey bro", "en-IN", "male"), null);
  assert.equal(await writeIn(speech, "👍 123", "od-IN", "male"), null);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { hearNote, translateFor, type Speech } from "../lib/translate.ts";

const speech: Speech = {
  hear: async (_audio, _mime, mode, language) => `${mode}:${language}`,
  translate: async (text, from, to) => `${to}(${text})`,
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

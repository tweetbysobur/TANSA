import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { createApp } from "../server.mjs";

const speech = {
  listen: async () => ({ original: "Good morning", english: "Good morning" }),
  translate: async (text, language) => `${language}: ${text}`,
  speak: async () => Buffer.from("mp3"),
};

test("two people exchange a translated note, outsiders are refused", async (t) => {
  const dataDir = mkdtempSync(path.join(tmpdir(), "tansa-"));
  const server = createApp({ speech, dataDir }).listen(0);
  t.after(() => {
    server.close();
    rmSync(dataDir, { recursive: true, force: true });
  });
  const base = `http://localhost:${server.address().port}`;
  const call = async (url, secret, options = {}) => {
    const response = await fetch(base + url, { ...options, headers: { "x-member": secret, ...options.headers } });
    return { status: response.status, body: await response.json() };
  };
  const profile = (name, language) => ({ method: "POST", body: JSON.stringify({ name, language, gender: "female" }) });

  const host = (await call("/api/rooms", "", profile("Ada", "en-IN"))).body;
  const url = `/api/rooms/${host.room}`;
  const guest = (await call(`${url}/join`, "", profile("Amma", "hi-IN"))).body;
  assert.equal((await call(`${url}/join`, "", profile("Eve", "ta-IN"))).status, 403);

  const note = { method: "POST", body: "audio", headers: { "content-type": "audio/webm" } };
  assert.equal((await call(`${url}/notes`, "wrong", note)).status, 403);
  assert.equal((await call(`${url}/notes`, host.secret, note)).status, 200);
  assert.equal((await call(url, "")).body.notes, undefined);

  await call(url, guest.secret);
  await new Promise((resolve) => setTimeout(resolve, 50));
  const seen = (await call(url, guest.secret)).body.notes[0];
  assert.equal(seen.translated.text, "hi-IN: Good morning");
  assert.equal(seen.status, "ready");
});

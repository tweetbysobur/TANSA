import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "./languages.mjs";

const PUBLIC = path.join(path.dirname(fileURLToPath(import.meta.url)), "public");
const MAX_AUDIO = 2 * 1024 * 1024;
const MAX_NOTES = 60; // per room, protects Sarvam credits
const MAX_ROOMS_PER_DAY = 200;
const AUDIO_TYPES = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav", "audio/mpeg": "mp3" };
const STATIC = { "/app.js": "text/javascript", "/app.css": "text/css" };

class Fail extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const token = () => randomBytes(16).toString("hex");

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new Fail(413, "That note is too large.");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function readProfile(req) {
  let body;
  try {
    body = JSON.parse(await readBody(req, 2000));
  } catch (error) {
    if (error instanceof Fail) throw error;
    throw new Fail(400, "Bad request.");
  }
  const name = String(body?.name ?? "").trim().slice(0, 30);
  if (!name) throw new Fail(400, "Enter your name.");
  if (!Object.hasOwn(LANGUAGES, body.language)) throw new Fail(400, "Choose a language.");
  if (body.gender !== "female" && body.gender !== "male") throw new Fail(400, "Choose a voice.");
  return { name, language: body.language, gender: body.gender };
}

export function createApp({ speech, dataDir }) {
  mkdirSync(path.join(dataDir, "audio"), { recursive: true });
  const dbFile = path.join(dataDir, "rooms.json");
  let rooms = {};
  try {
    rooms = JSON.parse(readFileSync(dbFile, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const save = () => {
    writeFileSync(`${dbFile}.tmp`, JSON.stringify(rooms));
    renameSync(`${dbFile}.tmp`, dbFile);
  };
  const audioPath = (file) => path.join(dataDir, "audio", file);
  const working = new Set();
  const failed = new Map();

  // Translate and voice a note for one listener. Runs once, in the background.
  function prepare(note, sender, listener) {
    const key = `${note.id}:${listener.id}`;
    if (note.for[listener.id] || working.has(key) || Date.now() - (failed.get(key) ?? 0) < 15000) return;
    if (sender.language === listener.language) {
      note.for[listener.id] = { text: note.original, audio: note.audio };
      return save();
    }
    working.add(key);
    (async () => {
      const text =
        listener.language === "en-IN"
          ? note.english
          : await speech.translate(note.english, listener.language, sender.gender);
      const voice = await speech.speak(text, listener.language, sender.gender);
      const file = `${token()}.mp3`;
      writeFileSync(audioPath(file), voice);
      note.for[listener.id] = { text, audio: file };
      failed.delete(key);
      save();
    })()
      .catch((error) => {
        failed.set(key, Date.now());
        console.error("prepare failed:", error.statusCode ?? "", error.message);
      })
      .finally(() => working.delete(key));
  }

  function member(roomId, secret) {
    const room = Object.hasOwn(rooms, roomId) ? rooms[roomId] : null;
    if (!room) throw new Fail(404, "This room does not exist.");
    const me = room.members.find((m) => m.secret === secret);
    return { room, me };
  }

  function view(room, me) {
    const other = room.members.find((m) => m !== me);
    const notes = room.notes.map((note) => {
      const mine = note.from === me.id;
      const sender = room.members.find((m) => m.id === note.from);
      const listener = mine ? other : me;
      if (listener) prepare(note, sender, listener);
      const theirs = listener && note.for[listener.id];
      return {
        id: note.id,
        mine,
        at: note.at,
        original: { text: note.original, audio: note.audio, language: sender.language },
        translated: theirs ? { ...theirs, language: listener.language } : null,
        status: theirs ? "ready" : !listener ? "waiting" : failed.has(`${note.id}:${listener.id}`) ? "failed" : "working",
      };
    });
    const profile = (m) => m && { name: m.name, language: m.language };
    return { me: profile(me), other: profile(other) ?? null, notes };
  }

  async function api(req, url) {
    const parts = url.pathname.split("/").filter(Boolean).slice(1);
    const secret = req.headers["x-member"] ?? "";

    if (req.method === "GET" && parts[0] === "languages") {
      return Object.entries(LANGUAGES).map(([code, l]) => ({ code, name: l.name }));
    }
    if (parts[0] !== "rooms") throw new Fail(404, "Not found.");

    if (req.method === "POST" && parts.length === 1) {
      const profile = await readProfile(req);
      const dayAgo = Date.now() - 86_400_000;
      if (Object.values(rooms).filter((r) => r.at > dayAgo).length >= MAX_ROOMS_PER_DAY) {
        throw new Fail(429, "Too many new rooms today. Try tomorrow.");
      }
      const room = token();
      const me = { id: token(), secret: token(), ...profile };
      rooms[room] = { at: Date.now(), members: [me], notes: [] };
      save();
      return { room, secret: me.secret };
    }

    const [, roomId, action] = parts;

    if (req.method === "POST" && action === "join") {
      const profile = await readProfile(req);
      const { room } = member(roomId, secret);
      if (room.members.length >= 2) throw new Fail(403, "This room is full.");
      const me = { id: token(), secret: token(), ...profile };
      room.members.push(me);
      save();
      return { room: roomId, secret: me.secret };
    }

    const { room, me } = member(roomId, secret);
    if (!me) {
      if (req.method === "GET" && !action) {
        return { me: null, host: room.members[0].name, full: room.members.length >= 2 };
      }
      throw new Fail(403, "Join this room first.");
    }

    if (req.method === "GET" && !action) return view(room, me);

    if (req.method === "POST" && action === "notes") {
      const mimeType = String(req.headers["content-type"] ?? "").split(";")[0];
      if (!Object.hasOwn(AUDIO_TYPES, mimeType)) throw new Fail(415, "This audio format is not supported.");
      if (room.notes.length >= MAX_NOTES) throw new Fail(429, "This room has reached its note limit.");
      const audio = await readBody(req, MAX_AUDIO);
      if (audio.length === 0) throw new Fail(400, "The note is empty.");
      let heard;
      try {
        heard = await speech.listen(audio, mimeType, me.language);
      } catch (error) {
        console.error("listen failed:", error.statusCode ?? "", error.message);
        throw new Fail(502, "Could not process your note. Keep it under 30 seconds and try again.");
      }
      if (!heard.original) throw new Fail(422, "No speech heard. Try again.");
      const file = `${token()}.${AUDIO_TYPES[mimeType]}`;
      writeFileSync(audioPath(file), audio);
      room.notes.push({ id: token(), from: me.id, at: Date.now(), audio: file, ...heard, for: {} });
      save();
      return view(room, me);
    }
    throw new Fail(404, "Not found.");
  }

  return createServer(async (req, res) => {
    const send = (status, type, body) => {
      res.writeHead(status, {
        "content-type": type,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
        "referrer-policy": "no-referrer",
      });
      res.end(body);
    };
    try {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname.startsWith("/api/")) {
        return send(200, "application/json", JSON.stringify(await api(req, url)));
      }
      const audio = url.pathname.match(/^\/audio\/([a-f0-9]{32}\.(webm|mp4|ogg|wav|mp3))$/);
      if (audio) {
        const type = Object.keys(AUDIO_TYPES).find((t) => AUDIO_TYPES[t] === audio[2]);
        return send(200, type, await readFile(audioPath(audio[1])));
      }
      const asset = STATIC[url.pathname] ? url.pathname : "/index.html";
      return send(200, STATIC[asset] ?? "text/html; charset=utf-8", await readFile(path.join(PUBLIC, asset)));
    } catch (error) {
      if (error.code === "ENOENT") return send(404, "application/json", '{"error":"Not found."}');
      if (!(error instanceof Fail)) console.error(error);
      const message = error instanceof Fail ? error.message : "Something went wrong.";
      return send(error.status ?? 500, "application/json", JSON.stringify({ error: message }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("Set SARVAM_API_KEY in .env");
  const { createSpeech } = await import("./sarvam.mjs");
  const port = process.env.PORT ?? 3000;
  createApp({ speech: createSpeech(key), dataDir: process.env.DATA_DIR ?? "data" }).listen(port, () => {
    console.log(`Tansa on http://localhost:${port}`);
  });
}

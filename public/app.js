const app = document.querySelector("#app");
const roomId = location.pathname.match(/^\/r\/([a-f0-9]{32})$/)?.[1];
const storageKey = `tansa:${roomId}`;
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4Zm7-4h-2a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.93V21h2v-3.07A7 7 0 0 0 19 11Z"/></svg>';

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

const header = (title) => el("header", {}, title && el("h2", { textContent: title }), el("span", { className: "logo", textContent: "Tansa" }));

async function api(path, options = {}) {
  const secret = localStorage.getItem(storageKey) ?? "";
  const response = await fetch(path, { ...options, headers: { "x-member": secret, ...options.headers } });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error);
  return body;
}

let languageList = [];
let languageNames = {};

function profileForm(title, intro, action) {
  const name = el("input", { name: "name", required: true, maxLength: 30, autocomplete: "given-name" });
  const language = el("select", { name: "language" }, ...languageList.map((l) => el("option", { value: l.code, textContent: l.name })));
  const gender = el("select", { name: "gender" }, el("option", { value: "female", textContent: "Female voice" }), el("option", { value: "male", textContent: "Male voice" }));
  const error = el("p", { role: "alert" });
  const submit = el("button", { textContent: action });
  const form = el("form", {},
    el("label", {}, "Your name", name),
    el("label", {}, "You speak", language),
    el("label", {}, "Your notes sound like", gender),
    submit, error);
  form.onsubmit = async (event) => {
    event.preventDefault();
    submit.disabled = true;
    try {
      const joined = await api(roomId ? `/api/rooms/${roomId}/join` : "/api/rooms", {
        method: "POST",
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      localStorage.setItem(`tansa:${joined.room}`, joined.secret);
      location.assign(`/r/${joined.room}`);
    } catch (problem) {
      error.textContent = problem.message;
      submit.disabled = false;
    }
  };
  app.replaceChildren(header(), el("h1", { textContent: title }), el("p", { textContent: intro }), form);
}

const player = new Audio();
const play = (file) => {
  player.src = `/audio/${file}`;
  player.play().catch(() => {});
};

function noteCard(note, other) {
  const primary = note.mine ? note.original : note.translated;
  const secondary = note.mine ? note.translated : note.original;
  const card = el("article", { className: note.mine ? "note mine" : "note" });
  const time = new Date(note.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  card.append(el("p", { className: "soft", textContent: `${note.mine ? "You" : other?.name ?? ""} · ${time}` }));
  if (primary) card.append(el("p", { className: "text", textContent: primary.text, lang: primary.language }));
  if (note.mine && secondary) card.append(el("p", { className: "soft", textContent: secondary.text, lang: secondary.language }));
  const status = { working: "Translating…", failed: "Translation failed. Retrying.", waiting: "Waiting for your family to join." }[note.status];
  if (status) card.append(el("p", { className: "soft", textContent: status }));
  const actions = el("div", { className: "actions" });
  if (primary) actions.append(el("button", { textContent: note.mine ? "Play mine" : `Play in ${languageNames[primary.language]}`, onclick: () => play(primary.audio) }));
  if (secondary) actions.append(el("button", { className: "quiet", textContent: note.mine ? `Hear it in ${languageNames[secondary.language]}` : "Original voice", onclick: () => play(secondary.audio) }));
  card.append(actions);
  return card;
}

function room(first) {
  const title = el("h2");
  const invite = el("div", { className: "invite" });
  const list = el("section", { id: "notes" });
  const hint = el("p", { className: "soft", role: "status" });
  const mic = el("button", { className: "mic", type: "button", innerHTML: MIC, ariaLabel: "Record a note" });
  app.replaceChildren(el("header", {}, title, el("span", { className: "logo", textContent: "Tansa" })), invite, list, el("div", { className: "dock" }, mic, hint));

  const copy = el("button", { textContent: "Copy invite link" });
  copy.onclick = async () => {
    await navigator.clipboard.writeText(location.href);
    copy.textContent = "Link copied";
  };
  invite.append(el("p", { textContent: "Send this link to one family member. They pick their language and you start talking." }), copy);

  let shown = "";
  function render(data) {
    title.textContent = data.other ? `You and ${data.other.name}` : "Your family room";
    invite.hidden = Boolean(data.other);
    const next = JSON.stringify(data.notes);
    if (next === shown) return;
    shown = next;
    list.replaceChildren(...data.notes.map((note) => noteCard(note, data.other)));
    if (!data.notes.length) list.append(el("p", { className: "soft", textContent: "No notes yet. Tap the button and say good morning." }));
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }

  let recorder = null;
  let busy = false;
  const idle = () => {
    hint.textContent = `Tap to speak ${languageNames[first.me.language]}`;
  };

  async function send(blob) {
    busy = mic.disabled = true;
    hint.textContent = "Sending…";
    try {
      render(await api(`/api/rooms/${roomId}/notes`, { method: "POST", headers: { "content-type": blob.type.split(";")[0] }, body: blob }));
      idle();
    } catch (problem) {
      hint.textContent = problem.message;
    }
    busy = mic.disabled = false;
  }

  mic.onclick = async () => {
    if (recorder) return recorder.stop();
    if (busy) return;
    busy = true;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      hint.textContent = "Allow microphone access, then tap again.";
      busy = false;
      return;
    }
    busy = false;
    const chunks = [];
    const active = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
    const limit = setTimeout(() => active.stop(), 29000);
    active.ondataavailable = (event) => chunks.push(event.data);
    active.onstop = () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      recorder = null;
      mic.classList.remove("live");
      mic.ariaLabel = "Record a note";
      send(new Blob(chunks, { type: active.mimeType }));
    };
    active.start();
    recorder = active;
    mic.classList.add("live");
    mic.ariaLabel = "Stop and send";
    hint.textContent = "Listening. Tap to send.";
  };

  idle();
  render(first);
  const poll = async () => {
    try {
      render(await api(`/api/rooms/${roomId}`));
    } catch {}
    setTimeout(poll, 3000);
  };
  setTimeout(poll, 3000);
}

async function start() {
  languageList = await api("/api/languages");
  languageNames = Object.fromEntries(languageList.map((l) => [l.code, l.name]));
  if (!roomId) return profileForm("Call family more.", "Speak your language. Your family hears theirs. No typing, no install.", "Create family room");
  const data = await api(`/api/rooms/${roomId}`);
  if (data.me) return room(data);
  if (data.full) throw new Error("This room is full.");
  profileForm(`${data.host} wants to talk.`, "Pick your language. Notes arrive as text and voice.", "Join");
}

start().catch((problem) => app.replaceChildren(header(), el("h1", { textContent: problem.message })));

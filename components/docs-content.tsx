import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import pkg from "../package.json";
import { LANGUAGES, type Language } from "../lib/languages.ts";
import { HearIt } from "./hear-it.tsx";
import { CONTACT } from "./legal.tsx";

export const REPO = CONTACT.replace("/issues", "");
const version = (name: keyof typeof pkg.dependencies | keyof typeof pkg.devDependencies) => ({ ...pkg.dependencies, ...pkg.devDependencies })[name].replace("^", "");
const voice = (speaker: string) => speaker[0].toUpperCase() + speaker.slice(1, speaker.indexOf("_"));

/** Rows become stacked cards on phones, so nothing scrolls sideways. */
function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table className="d-table">
      <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} data-head={j ? head[j] : undefined}>{cell}</td>)}</tr>)}</tbody>
    </table>
  );
}
const Code = ({ children }: { children: string }) => <pre className="d-code" tabIndex={0}><code>{children}</code></pre>;

export interface Section { id: string; name: string; about: string; body: ReactNode }
/** Each chapter answers a question. The question was translated and spoken by the same Sarvam models the app uses. */
export interface Chapter { slug: string; title: string; language: Language; ask: string; english: string; sections: Section[] }

export const CHAPTERS: Chapter[] = [
  {
    slug: "use", title: "Use Tansa", language: "hi-IN", ask: "मैं कैसे शुरू करूँ?", english: "How do I start?",
    sections: [
      { id: "overview", name: "Overview", about: "What Tansa is and why it exists", body: <>
          <p className="d-lead">Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice.</p>
          <p>You speak or type in your language. The other person reads it and hears it in theirs. Tansa covers English and 10 Indian languages, in both directions.</p>
          <p>Tansa was built for the Sarvam Year-End Hackathon, for Resolution 06: Call Family More. Families are the first use case: a grandchild speaks English, a grandmother speaks Hindi, and each of them uses the language they know best. Sarvam AI does all the listening, translating and speaking.</p>
      </> },
      { id: "start", name: "Quick start", about: "From sign up to your first chat", body: <>
          <ol className="d-steps">
            <li><h3>Create an account</h3><p><Link href="/join">Sign up</Link> with Google or a username and password. You do not need a phone number or an email.</p></li>
            <li><h3>Choose your language and voice</h3><p>This is your main language, the one you speak and read. You can add more in Settings. The voice, female or male, is the one others hear when your messages are translated.</p></li>
            <li><h3>Find your person</h3><p>Open People and search a name or Tansa ID. You can also tap Share my Tansa ID in Settings and send the invite link.</p></li>
            <li><h3>Connect and talk</h3><p>Tap Connect. When they accept, the chat opens for both of you. Hold a conversation by voice or text.</p></li>
          </ol>
      </> },
      { id: "features", name: "Features", about: "Everything you can do today", body: <>
          <Table head={["Feature", "What it does"]} rows={[
            ["Voice notes", "Record up to 29 seconds. The other person gets the text and a spoken translation. They can also play your own recording."],
            ["Text messages", "Type up to 500 characters. The translation is read aloud too, for anyone who finds reading hard."],
            ["Both languages, side by side", "Each message keeps the original next to the translation."],
            ["More than one language", "Add every language you speak in Settings. In any chat, tap the language at the top to pick the one you use there."],
            ["Quick messages", "One tap sends “Have you eaten?”, “I miss you.”, “Can I call you this evening?” or a good morning."],
            ["Tansa ID", "Your username. Share it as a link that opens your profile, even for people who still have to sign up."],
            ["Profiles", "Each person has a page with their picture, languages and Tansa ID, and a button to connect or message."],
            ["People", "Everyone with an account, with their picture and languages. You must both agree before a chat opens."],
            ["Avatars", "Everyone gets a cartoon character drawn from their Tansa ID. Pick one of 12, or upload a photo."],
            ["Chat history", "The side menu lists your chats and marks unread ones. Search finds people and any message, in either language, and opens the chat at that message."],
          ]} />
      </> },
      { id: "limits", name: "Limits", about: "Lengths, sizes and daily caps", body: <>
          <Table head={["What", "Limit"]} rows={[
            ["Voice note", "29 seconds and 2 MB. Sarvam's direct speech-to-text takes up to 30 seconds."],
            ["Text message", "500 characters"],
            ["Messages", "100 per person each day, to protect our Sarvam credits"],
            ["Messages shown in a chat", "100 at a time. Tap Show earlier messages for more."],
            ["Search results", "The newest 30 messages that match"],
            ["People list", "100 at a time. Search to find anyone else."],
            ["Profile photo", "200 KB. Your browser crops and shrinks the photo before upload."],
          ]} />
          <p>Tansa does not have live calls, group chats or a phone app yet. It runs in the browser.</p>
      </> },
    ],
  },
  {
    slug: "how", title: "How it works", language: "ta-IN", ask: "என் குரல் அவங்ககிட்ட அவங்க பாஷைல எப்படி போகுது?", english: "How does my voice reach them in their language?",
    sections: [
      { id: "message", name: "Path of a message", about: "One voice note, from Hindi to Tamil", body: <>
          <p>Here is a Hindi voice note on its way to a Tamil speaker. We ran it through the same code the app uses. The words and clips below are from that run.</p>
          <ol className="d-path">
            <li><h3>Speak</h3><p>The browser records the note and sends it to the Tansa server.</p><HearIt src="/docs/path-hi.mp3">Hear the Hindi note</HearIt></li>
            <li><h3>Saaras listens</h3><p>It writes down what was said, once in Hindi and once in English.</p><blockquote><span lang="hi">हाँ बेटा, अभी खाया। तुम घर कब आ रहे हो?</span><span>Yes son, I just ate. When are you coming home?</span></blockquote></li>
            <li><h3>Mayura translates</h3><p>It turns the English into everyday Tamil.</p><blockquote><span lang="ta">ஆமா மகனே, நான் இப்பத்தான் சாப்பிட்டேன். நீங்க எப்போ வீட்டுக்கு வரப்போறீங்க?</span></blockquote></li>
            <li><h3>Bulbul speaks</h3><p>It reads the Tamil aloud, in the voice type the sender chose.</p><HearIt src="/docs/path-ta.mp3">Hear the Tamil version</HearIt></li>
          </ol>
          <p>We made the Hindi note with a Sarvam voice, so nobody&apos;s private recording is on this page.</p>
      </> },
      { id: "models", name: "Sarvam AI models", about: "Saaras, Mayura and Bulbul", body: <>
          <Table head={["Model", "Job", "How we call it"]} rows={[
            [<><b>Saaras v4</b> <code>saaras:v4</code></>, "Speech to text", <>Called with the speaker&apos;s language. Mode <code>transcribe</code> gives their words, and mode <code>translate</code> gives English.</>],
            [<><b>Mayura</b> <code>mayura:v1</code></>, "Translation", <>Mode <code>classic-colloquial</code>, so it sounds like everyday speech and not like a form. We pass the speaker&apos;s gender so verbs agree.</>],
            [<><b>Bulbul v4 Flash</b> <code>bulbul:v4-flash</code></>, "Text to speech", "Returns an MP3. Each language has its own female and male voice."],
          ]} />
          <h3>Which models run</h3>
          <p>Mayura translates to and from English. Two Indian languages therefore meet in English on the way. Tansa skips any step a message does not need.</p>
          <Table head={["From and to", "Voice note", "Text message"]} rows={[
            ["English to an Indian language", "Saaras, Mayura, Bulbul", "Mayura, Bulbul"],
            ["An Indian language to English", "Saaras twice, Bulbul", "Mayura, Bulbul"],
            ["Between two Indian languages", "Saaras twice, Mayura, Bulbul", "Mayura twice, Bulbul"],
            ["Same language", "Saaras only. The recording is the voice.", "Bulbul only"],
          ]} />
          <p>In the last row, a note in an Indian language still calls Saaras twice, because the English is kept with the message.</p>
      </> },
      { id: "languages", name: "Languages and voices", about: "11 languages and 22 voices", body: <>
          <p>Every language works for speaking, reading and listening. These are the Sarvam voices each one uses.</p>
          <ul className="d-langs">
            {Object.entries(LANGUAGES).map(([code, l]) => <li key={code}><b lang={code}>{l.letter}</b><div><h3>{l.name}</h3><p>{voice(l.female)} and {voice(l.male)}</p></div></li>)}
          </ul>
      </> },
      { id: "delivery", name: "Delivery and retries", about: "What working, ready and failed mean", body: <>
          <p>A text appears in your chat at once. A voice note appears as soon as Saaras has written it down. The translation and its voice are made after that, so you can keep talking.</p>
          <dl className="d-states">
            <div><dt>Working</dt><dd>Saved. The translation and voice are being made.</dd></div>
            <div><dt>Ready</dt><dd>The other person can read and play it.</dd></div>
            <div><dt>Failed</dt><dd>A step went wrong, or took over 90 seconds. Tap “Try again” on the message.</dd></div>
          </dl>
          <p>Only one retry can run at a time, so a double tap never pays for the same translation twice. An open chat checks for new messages every 3 seconds, and the chat list every 8. Both stop while the tab is hidden.</p>
      </> },
    ],
  },
  {
    slug: "stack", title: "Servers and tools", language: "bn-IN", ask: "Tansa-টা কী দিয়ে তৈরি?", english: "What is Tansa made with?",
    sections: [
      { id: "servers", name: "Servers", about: "Where Tansa runs", body: <>
          <p>The browser talks only to the Tansa server for your chats. The server holds the keys and talks to everyone else.</p>
          <div className="d-map">
            <div><h3>Your browser</h3><p>Records, plays and shows messages</p></div>
            <div className="d-hub"><h3>Tansa server</h3><p>Next.js on Vercel, Washington, D.C. (<code>iad1</code>)</p></div>
            <ul>
              <li><h3>Sarvam AI</h3><p>Speech and translation</p></li>
              <li><h3>Neon</h3><p>Postgres 18 on AWS, N. Virginia (<code>us-east-1</code>)</p></li>
              <li><h3>Google</h3><p>Sign in, if you choose it</p></li>
              <li><h3>Resend</h3><p>Email verification links</p></li>
            </ul>
          </div>
          <ul>
            <li>The server runs as Vercel Functions on Node.js. There is no machine to keep alive, and it scales with use.</li>
            <li>The server and the database are both in the Washington, D.C. area, so queries travel a short way.</li>
            <li>Message routes may run for up to 60 seconds, which leaves room for all three models.</li>
            <li>Voice notes and photos are stored in Postgres, next to the messages they belong to. There is no public file storage.</li>
          </ul>
      </> },
      { id: "tools", name: "Tools", about: "Every tool, with its version", body: <>
          <Table head={["Tool", "Version", "Used for"]} rows={[
            ["Next.js, App Router", version("next"), "Pages, API routes and the build"],
            ["React", version("react"), "The interface"],
            ["TypeScript", version("typescript"), "All code, in strict mode"],
            [<>Sarvam SDK, <code>sarvamai</code></>, version("sarvamai"), "Calls to Saaras, Mayura and Bulbul"],
            ["Better Auth", version("better-auth"), "Accounts, sessions, Google sign-in and sign-in limits"],
            [<>node-postgres, <code>pg</code></>, version("pg"), "Database queries, written as plain SQL"],
            ["DiceBear Avataaars", version("@dicebear/avataaars"), "Cartoon avatars, drawn on our own server"],
            ["Lucide", version("lucide-react"), "Icons"],
            ["Anek", version("@fontsource-variable/anek-latin"), "One typeface family for all 10 scripts, served from our own site"],
            ["Vercel", "Hosted", "Hosting and deploys"],
            ["Neon", "Postgres 18", "Database"],
            ["Resend", "Hosted", "Verification email"],
            ["GitHub", "Hosted", "Source code"],
          ]} />
          <p>The styles are plain CSS. There is no CSS framework and no component library.</p>
      </> },
      { id: "database", name: "Database", about: "What each table holds", body: <>
          <Table head={["Table", "Holds"]} rows={[
            [<code>user</code>, "Name, username, main language, voice choice and optional email"],
            [<><code>account</code> <code>session</code></>, "Sign-in methods, hashed passwords and signed-in devices"],
            [<code>speaks</code>, "The other languages a person speaks"],
            [<code>chat_language</code>, "The language a person picked for one chat"],
            [<code>connection</code>, "Two people, who asked, and whether the other accepted"],
            [<code>message</code>, "The original, its English, the translation, both languages and the state"],
            [<code>audio</code>, "The recording and the spoken translation, as bytes"],
            [<code>read_mark</code>, "The last message each person has seen in a chat"],
            [<code>avatar</code>, "An uploaded photo or a chosen character"],
            [<code>email_check</code>, "Verification links, stored as a hash, with their expiry"],
          ]} />
          <p>Each pair of people has one <code>connection</code> row, and a message cannot exist without it. Deleting an account also deletes its connections, messages, audio and photo. Better Auth adds small tables for verification and rate limits, and <code>cleanup</code> records one-time data fixes.</p>
      </> },
      { id: "api", name: "API", about: "Every route and what it does", body: <>
            <p>The app uses these routes. All need you to be signed in, except sign-in itself and the email confirmation. They are not a public API and can change.</p>
            <Table head={["Route", "Does"]} rows={[
              [<code>GET /api/home</code>, "Your chats and connection requests"],
              [<code>GET /api/people?q=</code>, "Lists or searches people"],
              [<code>GET /api/people/[username]</code>, "One person's profile, and whether you are connected"],
              [<code>POST /api/people</code>, "Connects, accepts or declines"],
              [<code>GET /api/search?q=</code>, "Finds messages in your own chats"],
              [<code>GET /api/chat/[username]</code>, "Messages in a chat, and marks them read"],
              [<code>POST /api/chat/[username]</code>, "Sends text, a quick message or a voice note"],
              [<code>PUT /api/chat/[username]</code>, "Sets the language you use in that chat"],
              [<code>PUT /api/languages</code>, "Saves every language you speak, main one first"],
              [<code>POST /api/messages/[id]/retry</code>, "Tries a failed translation again"],
              [<code>GET /api/audio/[id]</code>, "Plays the recording or the spoken translation"],
              [<code>GET /api/avatar/[username]</code>, "A person's picture"],
              [<code>PUT, DELETE /api/avatar</code>, "Sets or removes your picture"],
              [<code>GET, POST /api/email</code>, "Email status, and sends a verification link"],
              [<code>POST /api/email/confirm</code>, "Confirms the link you opened"],
              [<code>/api/auth/*</code>, "Sign up, sign in, sign out and profile, by Better Auth"],
            ]} />
            <h3>Errors</h3>
            <p>Errors come back as JSON, in words a person can read.</p>
            <Code>{`HTTP 429\n{ "error": "You have reached today's message limit." }`}</Code>
      </> },
      { id: "code", name: "Code map", about: "Where to find things", body: <>
            <Code>{`app/
  page.tsx          landing page
  join, signin      account pages
  (app)/            chats, people and settings
  api/              the routes in the API section
components/         chat, recorder, side menu, forms
lib/
  sarvam.ts         calls to Saaras, Mayura and Bulbul
  translate.ts      which model runs, and in what order
  chat.ts           connections, messages, retries, limits
  auth.ts           accounts and sign-in
  schema.sql        database tables
scripts/migrate.ts  creates missing tables on each deploy
test/               tests for the translation order`}</Code>
            <p>Start with <a href={`${REPO}/blob/main/lib/translate.ts`}>translate.ts</a> and <a href={`${REPO}/blob/main/lib/sarvam.ts`}>sarvam.ts</a>. They hold the core of Tansa.</p>
      </> },
    ],
  },
  {
    slug: "safety", title: "Accounts and safety", language: "te-IN", ask: "నా messages ఎవరు చూడగలరు?", english: "Who can see my messages?",
    sections: [
      { id: "accounts", name: "Accounts", about: "Usernames, Google and email", body: <>
          <ul>
            <li><b>Username.</b> 3 to 30 letters, numbers, dots or underscores, with a password of at least 8 characters.</li>
            <li><b>Google.</b> You sign in with Google, then choose a Tansa ID, language and voice.</li>
            <li><b>Email.</b> Optional. Add it in Settings and open the link we send. The link works once and expires in one hour.</li>
          </ul>
          <p>Tansa cannot reset a forgotten password yet, so keep yours somewhere safe.</p>
      </> },
      { id: "security", name: "Security", about: "How your chats are protected", body: <>
          <ul>
            <li>All traffic uses HTTPS.</li>
            <li>The Sarvam, Google, Resend and database keys stay on the server. They never reach the browser or the code repository.</li>
            <li>Passwords are stored hashed. Nobody can read them, including us.</li>
            <li>Repeated sign-in attempts are slowed down.</li>
            <li>The server checks that you belong to a chat every time you load a message or play a voice note.</li>
            <li>A chat needs both people to agree first.</li>
            <li>Verification emails are limited to one a minute and five a day, so nobody can flood an inbox.</li>
            <li>Uploaded photos must be real JPEG files.</li>
          </ul>
          <p>Messages are not end-to-end encrypted. The server has to read them to translate them.</p>
      </> },
      { id: "privacy", name: "Privacy", about: "Who receives what", body: <>
          <Table head={["Who", "Receives"]} rows={[
            ["The person you chat with", "Your messages, translations and voice notes"],
            ["Anyone signed in", "Your name, Tansa ID, languages and picture"],
            ["Sarvam AI", "Message text and voice notes, to translate and speak them"],
            ["Resend", "Your email address, if you ask for a verification link"],
            ["Vercel and Neon", "They host the app and its database"],
          ]} />
          <p>There are no adverts and no tracking tools. Read the full <Link href="/privacy">privacy policy</Link> and <Link href="/terms">terms</Link>.</p>
      </> },
    ],
  },
  {
    slug: "build", title: "Build it yourself", language: "pa-IN", ask: "ਕੀ ਮੈਂ ਇਸਨੂੰ ਆਪਣੇ computer 'ਤੇ ਚਲਾ ਸਕਦੀ ਹਾਂ?", english: "Can I run this on my computer?",
    sections: [
      { id: "run", name: "Run it yourself", about: "Set it up on your computer", body: <>
            <p>You need Node.js 22.18 or later, a Postgres database and a <a href="https://dashboard.sarvam.ai">Sarvam API key</a>.</p>
            <Code>{`git clone ${REPO}.git
cd TANSA
npm install
cp .env.example .env    # fill in the values
npm run migrate
npm run dev`}</Code>
            <h3>Settings</h3>
            <Table head={["Variable", "Needed", "What it is"]} rows={[
              [<code>DATABASE_URL</code>, "Yes", "Postgres connection string"],
              [<code>SARVAM_API_KEY</code>, "Yes", "Your Sarvam AI key"],
              [<code>BETTER_AUTH_SECRET</code>, "Yes", "A long random string that signs sessions"],
              [<code>BETTER_AUTH_URL</code>, "Yes", "The address of your site"],
              [<><code>GOOGLE_CLIENT_ID</code> <code>GOOGLE_CLIENT_SECRET</code></>, "No", "Turns on the Google button when both are set"],
              [<code>RESEND_API_KEY</code>, "No", "Turns on email verification"],
            ]} />
            <p>Keep <code>.env</code> out of git. It is already in <code>.gitignore</code>. To send email from your own domain, change the sender in <code>lib/verify.ts</code>.</p>
            <h3>Check your changes</h3>
            <Code>{`npm test             # translation order
npm run typecheck    # types`}</Code>
      </> },
      { id: "deploy", name: "Deploy", about: "What happens on each push", body: <>
          <p>The live site deploys from the <code>main</code> branch. Each push does this:</p>
          <ol>
            <li>Vercel installs the packages.</li>
            <li><code>scripts/migrate.ts</code> creates any missing tables. It is safe to run many times.</li>
            <li>Next.js builds the site.</li>
            <li>If every step passes, the new version replaces the old one. If one fails, the old version stays up.</li>
          </ol>
      </> },
      { id: "help", name: "Help and credits", about: "Report a problem, and thanks", body: <>
          <p>Found a problem or have an idea? <a href={CONTACT}>Open an issue on GitHub</a>. That page is public, so never post your password. The full source is in the <a href={REPO}>Tansa repository</a>.</p>
          <ul>
            <li>Speech and translation by <a href="https://www.sarvam.ai">Sarvam AI</a>. Developer docs are at <a href="https://docs.sarvam.ai">docs.sarvam.ai</a>.</li>
            <li>Avatars by <a href="https://www.dicebear.com">DiceBear</a>, using Avataaars by Pablo Stanley.</li>
            <li>The people and meadow in the pictures on this site were made with AI.</li>
          </ul>
      </> },
    ],
  },
];

/** The words inside a section, for search. */
function words(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(words).join(" ");
  if (!isValidElement<{ children?: ReactNode; head?: ReactNode[]; rows?: ReactNode[][] }>(node)) return "";
  const { children, head, rows } = node.props;
  return [children, head, rows as ReactNode].map(words).join(" ");
}

export const INDEX = CHAPTERS.map(({ slug, title: name, language, sections }) => ({
  slug, title: name, letter: LANGUAGES[language].letter, lang: language,
  sections: sections.map(({ id, name: section, about, body }) => ({ id, name: section, about, text: words(body).replace(/\s+/g, " ").trim() })),
}));
export type Index = typeof INDEX;

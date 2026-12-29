<p align="center">
  <a href="https://tansa.abdulsobur.xyz"><img src="public/og.jpg" width="100%" alt="Tansa. Speak yours. They hear theirs."></a>
</p>

# Tansa

**Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice.**

You speak yours. They hear theirs.

- **Website:** https://tansa.abdulsobur.xyz
- **Demo video:** [watch every step in 3 minutes](https://youtu.be/wK-yImaQl40)
- **Short film:** [72 seconds](https://abdulsobur.xyz/#tansa)
- **Docs:** https://tansa.abdulsobur.xyz/docs
- **Demo script:** [DEMO.md](DEMO.md), every step in plain words
- **Product details:** [PRODUCT.md](PRODUCT.md)
- **Talk to us:** [X](https://x.com/tweetbysobur), [Telegram](https://t.me/tweetbysobur) or [email](mailto:tweetbysobur@gmail.com)

> Built for the Sarvam Year-End Hackathon, Resolution 06: Call Family More. Families are the first use case.

**On this page**

1. [What we are building](#what-we-are-building)
2. [The problem](#the-problem)
3. [How Tansa solves it](#how-tansa-solves-it)
4. [Who it is for](#who-it-is-for)
5. [How to use it](#how-to-use-it)
6. [What you can do](#what-you-can-do)
7. [Languages](#languages)
8. [How we use Sarvam AI](#how-we-use-sarvam-ai)
9. [Privacy and safety](#privacy-and-safety)
10. [For developers](#for-developers)
11. [Contact](#contact)

## What we are building

Tansa is a chat for two people who speak different languages.

You talk or type in your language. The other person reads your message, and hears it, in theirs. When they answer in their language, you read and hear it in yours.

| Find people | See who they are | Talk |
| --- | --- | --- |
| <img src=".github/images/people.jpg" alt="The People page: five people, each with a picture, a name and the language they speak."> | <img src=".github/images/profile.jpg" alt="Amma's profile: her picture, her Tansa ID and the line: You use English. Amma reads and hears it in Hindi."> | <img src=".github/images/chat.jpg" alt="A chat in English and Hindi. Each message shows both languages and can be played."> |

The people in these pictures are example accounts.

## The problem

People in India speak many languages. Relatives, friends and colleagues often do not share one they both speak well.

| The usual way | The problem |
| --- | --- |
| Copy each message into a translator and back | It is slow, and it breaks the conversation |
| Send text only | It leaves out people who do not type or read comfortably |
| Keep to a few simple words | You stop saying what you mean, and then you stop calling |

## How Tansa solves it

Translation happens inside the conversation. You set your main language once. If you speak more than one, you can pick another for any chat.

This is what happens when you send a voice note:

```mermaid
%%{init: {"theme": "base", "themeVariables": {"actorBkg": "#5b7a0c", "actorBorder": "#5b7a0c", "actorTextColor": "#ffffff", "actorLineColor": "#8aa33a", "signalColor": "#5b7a0c", "signalTextColor": "#5b7a0c", "noteBkgColor": "#f5f8e4", "noteBorderColor": "#8aa33a", "noteTextColor": "#33440a", "sequenceNumberColor": "#ffffff"}}}%%
sequenceDiagram
  autonumber
  participant Y as You (Tamil)
  participant T as Tansa
  participant S as Saaras
  participant M as Mayura
  participant B as Bulbul
  participant F as Your friend (Hindi)
  Y->>T: Voice note in Tamil
  T->>S: What did they say?
  S-->>T: The words in Tamil and in English
  T->>M: English to Hindi
  M-->>T: The words in Hindi
  T->>B: Say it in Hindi
  B-->>T: The voice
  T->>F: Text and voice in Hindi
  Note over F: The Tamil text and recording stay in the message too
```

### A real example

We sent one line through the app's own translation and voice code: **"Good morning. Have you eaten? I will call you on Sunday."** Then we gave each spoken result back to Saaras, to check that the voice says the right thing.

| Language | What Tansa wrote and said | What Saaras heard, in English |
| --- | --- | --- |
| Hindi | नमस्ते। क्या आपने खाना खा लिया है? मैं आपको Sunday को phone करूँगी। | Hello, have you eaten? I will call you on Sunday. |
| Bengali | শুভ সকাল। খেয়েছেন? রবিবার আমি আপনাকে call করবো। | Good morning. Have you eaten? I will call you on Sunday. |
| Tamil | வணக்கம். சாப்பிட்டீங்களா? நான் உங்களுக்கு ஞாயிற்றுக்கிழமை phone பண்றேன். | Hello, have you eaten? I will call you on Sunday. |
| Marathi | शुभ सकाळ. तुम्ही जेवले आहे का? मी तुम्हाला रविवारी फोन करते. | Good morning, have you eaten? I will call you on Sunday. |

Words like "phone" and "Sunday" sometimes stay in English. We ask Mayura for its everyday style, which mixes languages the way many people do when they talk.

## Who it is for

- **Families** whose members grew up with different languages. This is where we start.
- **Friends and couples** from different states.
- **Neighbours, classmates and colleagues** without a shared first language.
- **People who would rather speak than type**, or who find reading hard.

## How to use it

You need a web browser, on a phone or a computer. There is nothing to install.

1. Open [tansa.abdulsobur.xyz](https://tansa.abdulsobur.xyz) and press **Create your account**. Use Google, or a username and a password. Your username is your **Tansa ID**.
2. Choose your main language, and a female or male voice. Others hear your translated messages in that voice.
3. Open **People** and search for a name or a Tansa ID. Press **Connect**. Is the person not on Tansa yet? Press **Share my Tansa ID** and send them your link.
4. When they accept, open the chat.
5. Tap the microphone and talk for up to 29 seconds, or type up to 500 characters. Press send.
6. Press **Play** under any message to hear it.

**To try it alone,** make two accounts with different languages. Open one in a normal window and one in a private window, then connect them.

## What you can do

| What you want to do | How |
| --- | --- |
| Send a voice note | Tap the microphone, talk for up to 29 seconds, then send |
| Say something with one tap | Press **+** and pick a quick message, such as "Have you eaten?" |
| Hear the real voice of the other person | Play the original recording. It stays beside the translation |
| Find an old message | Type any word in **Search chats**, in your language or theirs. The chat opens at that message |
| Read further back | Press **Show earlier messages** |
| Fix a translation that did not arrive | Press **Try again** on the message |
| Share your profile | Press **Share my Tansa ID** |
| Change your picture | In **Settings**, upload a photo or pick one of 12 characters |
| Add every language you speak | In **Settings**, tick as many of the 11 as you like. People see them on your profile |
| Use another language with one person | Open the chat and tap the language at the top. You then speak, read and hear that language there |
| Type in English in a chat set to another language | Tansa writes and speaks your message in that language, then translates it for the other person |
| Change your main language or voice | In **Settings**. New messages use it, and older ones stay as they are |

## Languages

Tansa works in 11 languages: **English, Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi and Odia.**

You can speak, read and listen in each one. Each has a female and a male voice. Any language can talk to any other.

## How we use Sarvam AI

All speech and translation comes from [Sarvam AI](https://www.sarvam.ai).

| Job | Product | Model |
| --- | --- | --- |
| Turn a voice note into text, and into English | Saaras | `saaras:v4` |
| Translate the text | Mayura | `mayura:v1` |
| Say it out loud | Bulbul | `bulbul:v4-flash` |

Tansa makes only the calls a message needs:

- **The listener reads English.** Saaras already gave us the English, so a voice note skips Mayura.
- **Both people speak the same language.** Nothing is translated. A voice note plays as it was recorded.
- **Two Indian languages.** Mayura works to and from English, so a typed message takes two steps. A voice note takes one, because Saaras did the first.

## Privacy and safety

- **You choose who can message you.** A chat opens only after both people agree.
- **Only the two people in a chat can open it.** The server checks this for every message, search and voice note.
- **Your profile is for signed-in people only.** It shows your name, picture, Tansa ID and languages.
- **How translation uses your messages.** The server reads each message and sends it to Sarvam AI to translate it and give it a voice.

Read the full [privacy policy](https://tansa.abdulsobur.xyz/privacy) and the [terms](https://tansa.abdulsobur.xyz/terms).

## For developers

Made with Next.js, React, TypeScript, Postgres on Neon, Better Auth and the Sarvam JavaScript SDK. It runs on Vercel.

### Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer, a Postgres database and a [Sarvam API key](https://dashboard.sarvam.ai).

```bash
git clone https://github.com/tweetbysobur/TANSA.git
cd TANSA
npm install
cp .env.example .env
```

Open `.env` and fill in the values:

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | The address of your Postgres database |
| `SARVAM_API_KEY` | Your key from Sarvam |
| `BETTER_AUTH_SECRET` | A long random text. Make one with `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Where the app runs. Keep `http://localhost:3000` on your computer |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. The Google button shows when both are set |
| `RESEND_API_KEY` | Optional. Turns on email verification |

Then make the tables and start:

```bash
npm run migrate
npm run dev
```

Open http://localhost:3000.

### Where things are

| Path | What is in it |
| --- | --- |
| [`lib/translate.ts`](lib/translate.ts) | The order of the translation steps |
| [`lib/sarvam.ts`](lib/sarvam.ts) | The calls to Saaras, Mayura and Bulbul |
| [`lib/languages.ts`](lib/languages.ts) | The 11 languages and their voices |
| [`lib/chat.ts`](lib/chat.ts) | Connections, messages, search and limits |
| [`lib/schema.sql`](lib/schema.sql) | The database tables |
| [`app/api/`](app/api) | The server routes |
| [`components/`](components) | The screens |

### Check your changes

```bash
npm test
npm run typecheck
```

`npm test` checks the order of the translation steps. It does not call Sarvam, so it costs nothing.

### If something does not work

| You see | Do this |
| --- | --- |
| "Allow microphone access, then tap again." | Allow the microphone for the site in your browser. Browsers allow it only on `https` or `localhost` |
| "No speech heard. Try again." | Speak closer to the microphone |
| "Not translated. Try again" on every message | Check `SARVAM_API_KEY` and your Sarvam credits |
| No Google button | Set both Google values, then restart |
| `ECONNREFUSED` | Your database is not running, or `DATABASE_URL` is wrong |

## Contact

Do you have a question, an idea or a problem? Write to us.

- **X:** [@tweetbysobur](https://x.com/tweetbysobur)
- **Telegram:** [@tweetbysobur](https://t.me/tweetbysobur)
- **Email:** [tweetbysobur@gmail.com](mailto:tweetbysobur@gmail.com)
- **Found a bug?** [Open an issue on GitHub](https://github.com/tweetbysobur/TANSA/issues)

Avatars: [DiceBear](https://www.dicebear.com) Avataaars, designed by Pablo Stanley.

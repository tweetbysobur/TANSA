# Tansa

https://tansa.abdulsobur.xyz

## 1. Product Overview

Tansa lets two people who speak different languages hold one conversation. Each person speaks or types in the language they know best. The other person reads the message, and hears it, in their own.

Tansa starts with people across India. It runs in the browser on phones and computers. It was built for the Sarvam Year-End Hackathon, Resolution 06: Call Family More, so families are its first use case.

## 2. Official Product Definition

> Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice.

## 3. Problem Statement

People in India speak many languages. Relatives, friends, neighbours and colleagues often do not share one they both speak well.

- Copying each message into a translator and back is slow, and it breaks the conversation.
- Text alone leaves out people who do not type or read comfortably.
- Many people settle for short, simple exchanges, or stop talking.

## 4. Product Vision

An India where a difference in language does not stop two people from talking.

## 5. Product Mission

To let each person speak, type, read and listen in their preferred language, and to handle the translation between them.

## 6. Target Audience

Tansa's first market is India's multilingual population:

- **Families** whose members grew up with different languages. This is the first use case.
- **Friends and couples** from different states.
- **Neighbours, classmates and colleagues** who live or work together without a shared first language.
- **People who prefer speaking to typing**, or who find reading hard.

Relatives who live outside India can use Tansa too. Nothing in the app limits it by location.

## 7. Proposed Solution

Tansa puts translation inside the conversation. Nobody copies text, switches apps or picks a language for each message. Each person sets their language once. After that, every message arrives as text and voice in the recipient's language, with the original beside it.

## 8. How Tansa Works

1. You sign up with Google, or with a username and password. The username is your Tansa ID.
2. You choose the language you speak and a female or male voice. Others hear your translated messages in that voice.
3. You find someone by name or Tansa ID, or send them your invite link.
4. You send a connection request. They accept or decline it.
5. Once they accept, you both can send text and voice notes.
6. Each message reaches them in their language. Their replies reach you in yours.

Nobody can message you until you have both agreed to connect.

## 9. Core Features and Capabilities

**Accounts and profile**

- Sign up and sign in with Google, or with a username and password.
- A unique Tansa ID for every user.
- An automatic cartoon avatar. You can pick one of 12 characters or upload a photo.
- Settings for your name, email, language, voice, picture and password.
- Optional email verification.

**Finding people**

- A People page that lists users with their name, Tansa ID, picture and language.
- Search by name or Tansa ID.
- A profile page for every user, with their picture, name, Tansa ID and language.
- A shareable link that opens your profile, even for someone who still has to sign up. Profiles are visible to signed-in users only.
- Connection requests that you can accept, decline or cancel.

**Conversations**

- Text messages and voice notes.
- Automatic translation into the recipient's language.
- Translated audio for text messages and for voice notes.
- The original and the translation together in each message. You can also play the original recording.
- Quick messages, such as "Have you eaten?", sent with one tap.
- A chat list that marks unread chats.
- Chat history search by name, Tansa ID or any message, in the original or the translation. A result opens the chat at that message.
- Older messages load 100 at a time.
- A "Try again" button when a translation fails.

## 10. Supported Languages

Tansa supports 11 languages today:

1. English
2. Hindi
3. Bengali
4. Tamil
5. Telugu
6. Gujarati
7. Kannada
8. Malayalam
9. Marathi
10. Punjabi
11. Odia

Each one works for speaking, reading and listening, and each has a female and a male voice. India has many more languages. Tansa does not support the others yet.

## 11. Translation and Voice Architecture

Sarvam AI provides all speech and translation.

| Capability | Product | Model |
|---|---|---|
| Speech recognition and speech to English | Saaras | `saaras:v4` |
| Translation | Mayura | `mayura:v1` |
| Text to speech | Bulbul | `bulbul:v4-flash` |

**Path of a voice note**

1. The user records a voice note.
2. Saaras turns the speech into text in the speaker's language, and into English.
3. Mayura translates the English into the recipient's preferred language.
4. Bulbul generates the translated audio.
5. The recipient reads and listens to the message.

**Path of a text message**

Mayura translates the text, then Bulbul speaks it.

**When a step changes**

- Mayura translates to and from English. A text message between two Indian languages passes through English in two steps.
- When the recipient of a voice note reads English, Mayura is not needed. Saaras has already produced the English.
- When both people use the same language, there is no translation. A voice note plays as the original recording, and Bulbul still reads text messages aloud.

The code is in `lib/translate.ts` (order of steps), `lib/sarvam.ts` (API calls) and `lib/chat.ts` (connections, messages and limits).

## 12. Technology Stack

| Technology | Role |
|---|---|
| Next.js | Pages, API routes and build |
| React | Interface |
| TypeScript | Application code |
| PostgreSQL | Accounts, connections, messages, audio and photos |
| Neon | Database hosting |
| Better Auth | Accounts, sessions and Google sign-in |
| Sarvam JavaScript SDK (`sarvamai`) | Calls to Saaras, Mayura and Bulbul |
| Resend | Email verification links |
| Vercel | Hosting and deployment |

## 13. Product Experience Principles

- **Your language first.** In each message, your language is on top and theirs is below.
- **Voice and text are equal.** Every message can be read and heard.
- **Consent before contact.** A chat opens only after both people agree.
- **The original stays visible.** The translation never replaces what the person said.
- **Few steps.** You set your language once. Nothing asks for it again when you send a message.
- **Every script reads well.** Tansa uses Anek, a typeface family that covers every script it supports.
- **A calm interface.** White, dark green text and lemon green for actions, with white text on lemon.

## 14. Current Product Scope

Tansa today is a web application for one-to-one conversations between connected users, by text message and voice note, in 11 languages.

It does not include live calls, group chats or a phone app.

## 15. Current Limitations

- Voice notes can be up to 29 seconds long.
- Text messages can be up to 500 characters long.
- Each user can send 100 messages a day.
- Message search shows the newest 30 matches.
- Live voice calls are not available.
- Messages are not end-to-end encrypted.
- Password reset is not available.
- Email verification is optional.
- Computers make the translations and voices, so they can be wrong. Do not rely on them for medical, legal, money or emergency matters.

## 16. Privacy and Security Considerations

- Only the two people in a chat can open its messages and voice notes in the app. The server checks this on every request.
- Messages are not end-to-end encrypted. The server has to read them to translate them, and the person running Tansa has access to the database.
- Sarvam AI receives message text and voice notes to transcribe, translate and speak them.
- Anyone signed in can see your name, Tansa ID, language and picture.
- Passwords are stored hashed. API keys stay on the server.
- Voice notes and photos are stored in the database, not in public file storage.
- To delete an account or get a copy of its data, a user has to contact us. The app has no button for either yet.

Full details: https://tansa.abdulsobur.xyz/privacy

## 17. Future Product Direction

None of these exist today. They are possible next steps.

- Live voice calls with translation.
- Translated voice notes in the sender's own voice, only with their explicit consent.
- More languages.
- Better speech recognition and translation quality.
- Better accessibility and communication experiences.

## 18. Product Positioning

Tansa is a multilingual communication platform. The conversation between two people is the product. Translation and speech technology power it.

| Tansa is not only | Because |
|---|---|
| A translation app | It connects people and carries their whole conversation |
| A messaging app | Two people who share no language can use it together |
| An AI chatbot | You talk to a person, never to a bot |
| A social network | It has no feed, posts or followers. It is for private conversations |

## 19. Short Product Description

**One line:** Speak yours. They hear theirs.

**Short:** Tansa is a multilingual communication platform that connects people across India through translated text and voice.

**Full:** Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice.

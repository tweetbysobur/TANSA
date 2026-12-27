# Tansa

A chat app for families who speak different languages. You speak yours. They hear theirs.

https://tansa.abdulsobur.xyz

Built for the Sarvam Year-End Hackathon, Resolution 06: Call Family More.

Docs: https://tansa.abdulsobur.xyz/docs
Privacy: https://tansa.abdulsobur.xyz/privacy
Terms: https://tansa.abdulsobur.xyz/terms

## Run

Needs Node 22.18 or later and a Postgres database.

    npm install
    cp .env.example .env    # fill in the values
    npm run migrate
    npm run dev

`npm test` runs the translation tests.

## How a message travels

1. Saaras v4 turns a voice note into text in the speaker's language, and into English.
2. Mayura translates the English into the listener's language.
3. Bulbul v4 Flash speaks it.

Code: `lib/translate.ts` (steps), `lib/sarvam.ts` (API calls), `lib/chat.ts` (connections and messages).

Next.js, Postgres on Neon, Better Auth, hosted on Vercel. Voice notes are stored in Postgres and only the two people in a chat can load them.

Avatars: [DiceBear](https://www.dicebear.com) Avataaars, designed by Pablo Stanley.

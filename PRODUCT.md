# Tansa

Voice notes across languages. You speak your language. Your family hears theirs.

Sarvam Year-End Hackathon, Resolution 06: Call Family More.

## Problem

You want to talk to family who speak a different language. Typing and copying into a translator is slow. Some relatives do not type or read well.

## User

You live in Lagos and speak English. Your relative lives in India and speaks Hindi.

## How it works

1. You create a family room, pick your language and share a link.
2. Your relative opens the link and picks their language. No install, no password.
3. You tap one button and speak. Tap again to send.
4. Your relative sees the text in their language and can play it as voice.
5. They reply the same way. You read and hear it in yours.

## Sarvam products

| Step | Product | Model |
|---|---|---|
| Speech to text | Saaras | saaras:v4 |
| Translation | Mayura / Sarvam Translate | mayura:v1 |
| Voice reply | Bulbul | bulbul:v4-flash |

Speech to English uses Saaras `translate` mode. Speech in English to an Indian language uses Saaras `transcribe`, then Translate.

## Languages

English, Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Odia. Demo pair: English and Hindi.

Hausa, Yoruba, Igbo and Pidgin are not supported.

## v1, must work

- Room with a share link
- Language choice per person
- Tap to record, up to 29 seconds
- Translated text and voice for each note
- Replay the original voice
- Phone layout with space for the status bar

## v2, if time allows

- Translated note in the sender's own voice (Sarvam voice cloning, beta, with consent)
- Reminder: "You have not sent a note in 3 days"

## Roadmap only

Live calls, group rooms, native apps.

## Build rules

- The Sarvam key stays on the server. Never in the browser or the repo.
- Anyone with a room link can read the room, so links are long and random.
- All code is written after Dec 25, 12 AM IST.
- Commit every day.

## Test before building

- Saaras accuracy on a Nigerian English accent
- Hindi translation quality, checked by a Hindi speaker
- Phone browser recording on iPhone and Android

## Dates (IST)

- Dec 26: deployed skeleton, one note in, one translated note out
- Dec 28: v1 complete
- Dec 29: code freeze, demo video, README
- Dec 30, 12 AM: deadline. Submit early on Dec 29.

## Extra leaderboard points

- Daily commits
- Three Sarvam products in public code
- Posts tagging @SarvamAI and @SarvamForDevs with #SarvamYearEndHackathon
- Live link and demo video
- Product feedback form (+10)

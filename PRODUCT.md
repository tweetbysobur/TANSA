# Tansa

A chat app for families who speak different languages. You speak yours. They hear theirs.

Sarvam Year-End Hackathon, Resolution 06: Call Family More.

## Problem

You want to talk to family who speak another language. Copying messages into a translator is slow, and some relatives do not type or read well.

## How it works

1. You sign up with Google, or with a username and password. The username is your Tansa ID. Email is optional and can be added later.
2. You pick the language you speak and a voice.
3. You search a relative's Tansa ID and send a connect request.
4. They accept, and you chat by voice or text.
5. Every message reaches them as text and voice in their language. Replies come back in yours.

Nobody can message you until you accept. People shows everyone with an account. Search by name or Tansa ID.

## Sarvam products

| Step | Product | Model |
|---|---|---|
| Speech to text, speech to English | Saaras | saaras:v4 |
| Translation | Mayura | mayura:v1 |
| Voice | Bulbul | bulbul:v4-flash |

## Languages

English, Hindi, Bengali, Tamil, Telugu, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Odia.

## Profile

Everyone gets an automatic cartoon avatar. You can replace it with a photo in Settings, where you also change your name, email, language, voice and password.

## Limits

- Voice notes up to 29 seconds, text up to 500 characters
- 100 messages per person per day

## Next

Voice calls, then a translated note in the sender's own voice (Sarvam voice cloning, with consent).

## Design

White, ink `#1b1f16`, lemon green `#d3e65a`. Lemon is a fill, never text. Text on lemon is white. Glass only on bars that content scrolls behind. Anek, because it has a matching design for every script we support. Each contact's circle shows a letter from the script they read. Each message has two halves: your language on top, theirs below.

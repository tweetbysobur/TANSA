import { SarvamAIClient, type SarvamAI } from "sarvamai";
import { LANGUAGES } from "./languages.ts";
import type { Speech } from "./translate.ts";

let client: SarvamAIClient | undefined;
// When Sarvam is busy, wait 1, 2, 4, then 8 seconds before giving up.
const sarvam = () => (client ??= new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY!, maxRetries: 4 }));

export const speech: Speech = {
  async hear(audio, mimeType, mode, language) {
    const result = await sarvam().speechToText.transcribe({
      file: { data: audio, filename: "note", contentType: mimeType },
      model: "saaras:v4",
      mode,
      language_code: language,
    });
    return result.transcript.trim();
  },
  async identify(text) {
    return (await sarvam().text.identifyLanguage({ input: text.slice(0, 1000) })).language_code ?? null;
  },
  async translate(text, from, to, gender) {
    const result = await sarvam().text.translate({
      input: text.slice(0, 1000),
      source_language_code: from,
      target_language_code: to,
      model: "mayura:v1",
      mode: "classic-colloquial",
      speaker_gender: gender === "male" ? "Male" : "Female",
    });
    return result.translated_text;
  },
  async speak(text, language, gender) {
    const result = await sarvam().textToSpeech.convert({
      text: text.slice(0, 2500),
      language_code: language,
      model: "bulbul:v4-flash",
      // The SDK types lag behind the voices the API accepts.
      speaker: LANGUAGES[language][gender] as SarvamAI.TextToSpeechSpeaker,
      output_audio_codec: "mp3",
    });
    return Buffer.from(result.audios[0], "base64");
  },
};

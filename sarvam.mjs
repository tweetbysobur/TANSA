import { SarvamAIClient } from "sarvamai";
import { LANGUAGES } from "./languages.mjs";

export function createSpeech(apiKey) {
  const client = new SarvamAIClient({ apiSubscriptionKey: apiKey });

  async function saaras(audio, mimeType, mode, language) {
    const result = await client.speechToText.transcribe({
      file: { data: audio, filename: "note", contentType: mimeType },
      model: "saaras:v4",
      mode,
      language_code: language,
    });
    return result.transcript.trim();
  }

  return {
    // What the sender said, in their own words, plus an English pivot.
    async listen(audio, mimeType, language) {
      const original = await saaras(audio, mimeType, "transcribe", language);
      if (language === "en-IN") return { original, english: original };
      return { original, english: await saaras(audio, mimeType, "translate", language) };
    },

    async translate(english, language, gender) {
      const result = await client.text.translate({
        input: english.slice(0, 1000),
        source_language_code: "en-IN",
        target_language_code: language,
        model: "mayura:v1",
        mode: "classic-colloquial",
        speaker_gender: gender === "male" ? "Male" : "Female",
      });
      return result.translated_text;
    },

    async speak(text, language, gender) {
      const result = await client.textToSpeech.convert({
        text: text.slice(0, 2500),
        language_code: language,
        model: "bulbul:v4-flash",
        speaker: LANGUAGES[language][gender],
        output_audio_codec: "mp3",
      });
      return Buffer.from(result.audios[0], "base64");
    },
  };
}

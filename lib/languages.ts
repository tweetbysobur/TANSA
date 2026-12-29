// The 11 languages Bulbul can speak. `letter` is what a person's avatar shows.
export const LANGUAGES = {
  "en-IN": { name: "English", letter: "A", female: "simran_en_customer", male: "dev_en_conversational" },
  "hi-IN": { name: "Hindi", letter: "ह", female: "ritu_hi_customer", male: "kabir_hi_conversational" },
  "bn-IN": { name: "Bengali", letter: "ব", female: "roopa_bn_conversational", male: "arnab_bn_conversation" },
  "ta-IN": { name: "Tamil", letter: "த", female: "thenmozhi_ta_customer", male: "arun_ta_customer" },
  "te-IN": { name: "Telugu", letter: "తె", female: "kavitha_te_conversation", male: "charan_te_companion" },
  "gu-IN": { name: "Gujarati", letter: "ગ", female: "pooja_gu_conversational", male: "bhavik_gu_conversation" },
  "kn-IN": { name: "Kannada", letter: "ಕ", female: "sahana_kn_customer", male: "chetan_kn_conversation" },
  "ml-IN": { name: "Malayalam", letter: "മ", female: "anagha_ml_companion", male: "midhun_ml_companion" },
  "mr-IN": { name: "Marathi", letter: "म", female: "ishita_mr_conversational", male: "nilesh_mr_conversation" },
  "pa-IN": { name: "Punjabi", letter: "ਪ", female: "harpreet_pa_narration", male: "anand_pa_conversation" },
  "od-IN": { name: "Odia", letter: "ଓ", female: "subhashree_or_customer", male: "manas_or_customer" },
} as const;

export type Language = keyof typeof LANGUAGES;
export type Gender = "female" | "male";

export const isLanguage = (value: unknown): value is Language => typeof value === "string" && Object.hasOwn(LANGUAGES, value);
/** "Hindi, Tamil and English" */
export const nameLanguages = (list: Language[]) => new Intl.ListFormat("en-GB").format(list.map((code) => LANGUAGES[code].name));
/** The same for a small space: "Hindi, Tamil and 3 more" */
export const shortLanguages = (list: Language[]) =>
  list.length > 3 ? `${LANGUAGES[list[0]].name}, ${LANGUAGES[list[1]].name} and ${list.length - 2} more` : nameLanguages(list);

export const isGender = (value: unknown): value is Gender => value === "female" || value === "male";

import { LANGUAGES, type Language } from "../lib/languages.ts";

export function Logo() {
  return (
    <span className="logo">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M2 14a11 11 0 0 1 22 0 11 11 0 0 1-11 11H2z" fill="var(--ink)" />
        <path d="M30 30V19a9.500 9.500 0 0 0-19 0v1.500A9.500 9.500 0 0 0 20.500 30z" fill="var(--lemon)" stroke="#fff" strokeWidth="2" />
      </svg>
      <span>tansa</span>
    </span>
  );
}

// Your photo, or the cartoon character drawn from your Tansa ID.
export function Avatar({ username, photo, size = "" }: { username: string; photo?: number | null; size?: "" | "small" | "large" }) {
  return <img className={`avatar ${size}`} src={`/api/avatar/${encodeURIComponent(username)}?v=${photo ?? "c1"}`} alt="" loading="lazy" />;
}

export function ProfileFields({ language = "en-IN", gender = "female" }: { language?: string; gender?: string }) {
  return (
    <>
      <label>
        I speak
        <select name="language" defaultValue={language}>
          {Object.entries(LANGUAGES).map(([code, l]) => <option key={code} value={code}>{l.name}</option>)}
        </select>
      </label>
      <label>
        My translated voice
        <select name="gender" defaultValue={gender}>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
      </label>
    </>
  );
}

export const ID_RULES = { required: true, minLength: 3, maxLength: 30, pattern: "[A-Za-z0-9_.]+", title: "Letters, numbers, dots and underscores", autoCapitalize: "none", autoCorrect: "off", spellCheck: false };

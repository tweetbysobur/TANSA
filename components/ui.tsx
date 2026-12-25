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

// The automatic avatar: the logo's speech shape, turned and coloured by the Tansa ID, holding a letter in the person's script.
const SKINS = [["var(--fill)", "var(--lemon)"], ["var(--lemon)", "#fff"], ["var(--ink)", "var(--lemon)"]];

export function Avatar({ username, language, photo, size = "" }: { username: string; language: Language; photo?: number | null; size?: "" | "small" | "large" }) {
  const className = `avatar ${size}`;
  if (photo) return <img className={className} src={`/api/avatar/${encodeURIComponent(username)}?v=${photo}`} alt="" />;
  const hash = [...username].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) >>> 0, 0);
  const [ground, shape] = SKINS[hash % SKINS.length];
  return (
    <svg className={shape === "var(--lemon)" ? `${className} on-lemon` : className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="50" fill={ground} />
      <path d="M20 50a30 30 0 0 1 60 0 30 30 0 0 1-30 30H20z" fill={shape} transform={`rotate(${((hash >>> 3) % 4) * 90} 50 50)`} />
      <text x="50" y="52" textAnchor="middle" dominantBaseline="central">{LANGUAGES[language].letter}</text>
    </svg>
  );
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

import { APIError, betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { pool } from "./db.ts";
import { isGender, isLanguage } from "./languages.ts";

export const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

function checkProfile(user: Record<string, unknown>) {
  if (user.language != null && !isLanguage(user.language)) throw new APIError("BAD_REQUEST", { message: "Choose a language." });
  if (user.gender != null && !isGender(user.gender)) throw new APIError("BAD_REQUEST", { message: "Choose a voice." });
  if (typeof user.name === "string" && (!user.name.trim() || user.name.length > 40)) {
    throw new APIError("BAD_REQUEST", { message: "Use a name of 1 to 40 characters." });
  }
  if (user.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(user.contactEmail).slice(0, 255))) {
    throw new APIError("BAD_REQUEST", { message: "Enter a valid email." });
  }
}

// Username accounts have no email, but Better Auth needs a unique value. ".invalid" can never receive mail.
const placeholderEmail = (username: string) => `${username.toLowerCase()}@users.tansa.invalid`;

export const auth = betterAuth({
  appName: "Tansa",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: pool,
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: googleEnabled
    ? { google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! } }
    : {},
  user: {
    additionalFields: {
      language: { type: "string", required: false },
      gender: { type: "string", required: false },
      // Added later on the Settings page. Not verified, so it is never used to sign in.
      contactEmail: { type: "string", required: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          checkProfile(user);
          if (context?.path !== "/sign-up/email") return { data: { ...user, contactEmail: user.email } }; // Google
          if (typeof user.username !== "string") throw new APIError("BAD_REQUEST", { message: "Choose a username." });
          return { data: { ...user, email: placeholderEmail(user.username), contactEmail: null } };
        },
      },
      update: { before: async (user) => checkProfile(user) },
    },
  },
  rateLimit: { enabled: process.env.NODE_ENV === "production", storage: "database" },
  plugins: [username()],
});

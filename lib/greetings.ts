// One-tap messages. Written in English, then translated into the sender's language like any other message.
export const GREETINGS = {
  morning: "Good morning. Did you sleep well?",
  eaten: "Have you eaten?",
  miss: "I miss you.",
  call: "Can I call you this evening?",
} as const;

export type Greeting = keyof typeof GREETINGS;
export const isGreeting = (value: unknown): value is Greeting => typeof value === "string" && Object.hasOwn(GREETINGS, value);

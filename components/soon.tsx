import { Phone, UsersRound } from "lucide-react";

/** Labels only. Nothing here can be pressed until it works. */
export function Soon() {
  return (
    <section className="soon" aria-label="Coming soon">
      <h2>Coming soon</h2>
      <p><UsersRound size={22} strokeWidth={1.8} aria-hidden="true" />Group chats</p>
      <p><Phone size={22} strokeWidth={1.8} aria-hidden="true" />Live calls</p>
    </section>
  );
}

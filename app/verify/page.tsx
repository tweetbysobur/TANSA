import type { Metadata } from "next";
import { ConfirmEmail } from "../../components/confirm-email.tsx";
import { Logo } from "../../components/ui.tsx";

export const metadata: Metadata = { title: "Verify email, Tansa", referrer: "no-referrer" };

export default function Page() {
  return (
    <main className="entry">
      <Logo />
      <ConfirmEmail />
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT, Legal } from "../../components/legal.tsx";

export const metadata: Metadata = { title: "Terms, Tansa" };

export default function Page() {
  return (
    <Legal title="Terms of service">
      <p>By using Tansa you agree to these terms. If you do not agree, do not use it.</p>

      <h2>The service</h2>
      <p>Tansa is a free multilingual communication platform built for the Sarvam Year-End Hackathon. It may change, stop or lose data without notice. Do not use it as the only copy of anything important.</p>

      <h2>Translations</h2>
      <p>A computer makes the translations and voices. They can be wrong. Do not rely on them for medical, legal, money or emergency matters. Tansa is not a way to reach emergency services.</p>

      <h2>Your account</h2>
      <p>You must be 13 or older. Keep your password private. There is no password reset yet. You are responsible for what happens on your account.</p>

      <h2>Your content</h2>
      <p>Your messages, recordings and photos stay yours. You let Tansa store, translate and deliver them so the app can work. See the <Link href="/privacy">privacy policy</Link>.</p>

      <h2>Rules</h2>
      <ul>
        <li>Do not harass, threaten or deceive anyone.</li>
        <li>Do not pretend to be someone else.</li>
        <li>Do not send anything illegal, or anything you have no right to share.</li>
        <li>Do not attack, overload or scrape the service.</li>
      </ul>
      <p>We may limit or remove accounts that break these rules. Each account can send 100 messages a day.</p>

      <h2>No warranty</h2>
      <p>Tansa is provided as it is, without any warranty. As far as the law allows, we are not liable for loss caused by using it.</p>

      <h2>Contact</h2>
      <p>Questions or reports go to <a href={CONTACT}>our contact page</a>. That page is public, so leave out private details.</p>
    </Legal>
  );
}

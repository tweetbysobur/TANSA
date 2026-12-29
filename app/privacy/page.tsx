import type { Metadata } from "next";
import { CONTACT, Legal } from "../../components/legal.tsx";

export const metadata: Metadata = { title: "Privacy, Tansa" };

export default function Page() {
  return (
    <Legal title="Privacy policy">
      <p>Tansa is a multilingual communication platform that connects people across India by enabling seamless conversations in their preferred languages through translated text and voice. It was built for the Sarvam Year-End Hackathon. This page says what Tansa stores and who else handles it.</p>

      <h2>What we store</h2>
      <ul>
        <li>Your username, name, languages and translated voice choice.</li>
        <li>Your password in scrambled (hashed) form. We cannot read it.</li>
        <li>Your email, only if you add it or sign in with Google.</li>
        <li>If you sign in with Google: your name, email, profile picture address and the sign-in tokens Google returns.</li>
        <li>A profile photo, if you upload one.</li>
        <li>Who you asked to connect with and who accepted.</li>
        <li>Your messages, their translations, your voice notes and the spoken translations.</li>
        <li>For each sign in: your IP address and browser type, used to keep your account safe and to limit abuse.</li>
      </ul>

      <h2>How we use it</h2>
      <p>We use it to sign you in, deliver and translate your messages and stop abuse. We do not sell it. There are no adverts and no tracking tools. We set only the cookies needed to keep you signed in.</p>

      <h2>Who else handles it</h2>
      <ul>
        <li><a href="https://www.sarvam.ai/privacy-policy">Sarvam AI</a> receives your voice notes and message text to transcribe, translate and speak them.</li>
        <li><a href="https://resend.com/legal/privacy-policy">Resend</a> receives your email address to send the verification link.</li>
        <li><a href="https://vercel.com/legal/privacy-policy">Vercel</a> hosts the app.</li>
        <li><a href="https://neon.com/privacy-policy">Neon</a> hosts the database, in the United States.</li>
        <li><a href="https://policies.google.com/privacy">Google</a>, only if you choose to sign in with Google.</li>
      </ul>

      <h2>Who can see it</h2>
      <p>Only you and the person you chat with can open your messages and voice notes in the app. Everyone signed in to Tansa can see your name, username, languages and picture on the People page and on your profile, and can send you a connection request. The person running Tansa has access to the database. Messages are not end-to-end encrypted.</p>

      <h2>How long we keep it</h2>
      <p>We keep it until you ask us to delete your account. You can remove your profile photo yourself in Settings.</p>

      <h2>Your choices</h2>
      <p>You can change your name, email, languages and voice in Settings. To get a copy of your data or delete your account, <a href={CONTACT}>contact us</a>. That page is public, so give only your username and never your password.</p>

      <h2>Children</h2>
      <p>Tansa is for people aged 13 and over.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we update this page and the date above.</p>
    </Legal>
  );
}

import Link from "next/link";
import { LANGUAGES } from "../lib/languages.ts";
import { AppTour } from "./app-tour.tsx";
import { HearIt } from "./hear-it.tsx";
import { LandingMenu } from "./landing-menu.tsx";
import { CONTACT } from "./legal.tsx";
import { Logo } from "./ui.tsx";

const Meadow = ({ now }: { now?: boolean }) => (
  <picture>
    <source media="(max-width: 55.99rem)" srcSet="/meadow-tall.webp" />
    <img className="l-meadow" src="/meadow.webp" alt="" loading={now ? "eager" : "lazy"} />
  </picture>
);

export function Landing({ signedIn }: { signedIn: boolean }) {
  const start = <Link className="button" href={signedIn ? "/chats" : "/join"}>{signedIn ? "Open your chats" : "Create your account"}</Link>;
  return (
    <div className="landing">
      <div className="l-panel l-hero">
        <Meadow now />
        <header>
          <LandingMenu signedIn={signedIn} />
          <Logo />
          <nav aria-label="Main"><Link href="/docs">Docs</Link><a href="#how">How it works</a></nav>
          <Link className="button small" href={signedIn ? "/chats" : "/signin"}>Launch app</Link>
        </header>
        <main className="l-words">
          <h1>Speak yours. <span className="accent">They hear theirs.</span></h1>
          <p>Tansa connects people across India through translated text and voice, in 11 languages.</p>
          {start}
        </main>
        <div className="l-say">
          <p className="l-said">Have you eaten? I will call you on Sunday.</p>
          <div className="l-heard">
            <p lang="hi">क्या आपने खाना खा लिया? मैं आपको Sunday को phone करूँगा।</p>
            <HearIt />
          </div>
        </div>
        <img className="l-man" src="/man.webp" width={619} height={954} alt="A young man in a white shirt, smiling, with a phone in his hands" />
        <img className="l-woman" src="/woman.webp" width={588} height={846} alt="An older Indian woman in a cream saree, laughing, with a phone in her hands" />
      </div>

      <section className="l-inside" id="how" aria-labelledby="inside">
        <h2 id="inside">How it works</h2>
        <AppTour />
      </section>

      <footer className="l-panel l-foot">
        <Meadow />
        <div className="l-ask">
          <h2>Talk to family more.</h2>
          {start}
        </div>
        <div className="l-sheet">
          <div className="l-about">
            <Logo />
            <p>Tansa helps people across India connect and communicate in their preferred languages through translated text and voice.</p>
          </div>
          <nav aria-label="Footer">
            <div><h3>Tansa</h3><Link href="/join">Sign up</Link><Link href="/signin">Sign in</Link></div>
            <div><h3>Help</h3><Link href="/docs">Docs</Link><a href={CONTACT}>Contact</a><a href={CONTACT.replace("/issues", "")}>Source code</a></div>
            <div><h3>Legal</h3><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></div>
          </nav>
          <p className="l-langs">{Object.values(LANGUAGES).map((l) => l.name).join(", ")}</p>
          <p className="l-base"><span>© 2026 Tansa</span><span>Voice and translation by <a href="https://www.sarvam.ai">Sarvam AI</a></span></p>
        </div>
      </footer>
    </div>
  );
}

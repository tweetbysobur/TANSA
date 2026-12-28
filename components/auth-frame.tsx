import Link from "next/link";
import type { ReactNode } from "react";
import { HearIt } from "./hear-it.tsx";
import { Logo } from "./ui.tsx";

/** One framed panel: the form on the left, what Tansa does on the right. Phones get the form alone. */
export function AuthFrame({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="a-page">
      <div className="a-frame">
        <div className="a-form">
          <Link href="/" className="a-home" aria-label="Tansa home"><Logo /></Link>
          <main>
            <h1>{title}</h1>
            <p className="soft center">{text}</p>
            {children}
          </main>
          <footer>
            <span>By continuing you agree to the <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy policy</Link>.</span>
          </footer>
        </div>
        <aside className="a-show" aria-label="What Tansa does">
          <img className="l-meadow" src="/meadow-tall.webp" alt="" />
          <div className="a-words">
            <h2>You talk your way. They hear theirs.</h2>
            <p>Send voice or text. Tansa turns it into your family&apos;s language and reads it aloud.</p>
          </div>
          <div className="a-demo">
            <div className="a-card">
              <div className="a-who"><i><img src="/woman.webp" alt="" /></i><p><b>Amma</b><span>Speaks Hindi (example chat)</span></p></div>
              <div className="a-mine"><p>Have you eaten? I will call you on Sunday.</p><p lang="hi">क्या आपने खाना खा लिया? मैं आपको Sunday को phone करूँगा।</p></div>
              <div className="a-theirs"><p>Yes son, I just ate. When are you coming home?</p><p lang="hi">हाँ बेटा, मैंने अभी खाया। तुम घर कब आ रहे हो?</p></div>
            </div>
            <div className="a-chip a-hear"><HearIt /></div>
            <div className="a-chip a-langs"><b>English and 10 Indian languages</b><span lang="hi">हिन्दी, தமிழ், తెలుగు, বাংলা, ਪੰਜਾਬੀ</span></div>
          </div>
        </aside>
      </div>
    </div>
  );
}

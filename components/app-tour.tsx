"use client";
import { useState } from "react";

const SCREENS = [
  { shot: "chat", title: "Talk your way", text: "Send voice or text. Each message shows both languages and plays aloud.", alt: "A Tansa chat in English and Hindi, with play buttons under each message" },
  { shot: "people", title: "Find your person", text: "Search a name or Tansa ID and connect. You see the language they speak before you say hello.", alt: "The People screen, listing names with the language each person speaks" },
  { shot: "settings", title: "Make it yours", text: "Pick a character or upload a photo, then share your Tansa ID with one link.", alt: "The Settings screen, with a choice of cartoon avatars and a share button" },
];

/** The real app inside a phone. Choosing a line changes the screen. */
export function AppTour() {
  const [at, setAt] = useState(0);
  return (
    <div className="l-tour">
      <ol>
        {SCREENS.map(({ title, text }, i) => (
          <li key={title}>
            <button type="button" aria-pressed={i === at} onClick={() => setAt(i)}><strong>{title}</strong><span>{text}</span></button>
          </li>
        ))}
      </ol>
      <div className="l-stage l-panel">
        <picture><source media="(max-width: 55.99rem)" srcSet="/meadow-tall.webp" /><img className="l-meadow" src="/meadow.webp" alt="" loading="lazy" /></picture>
        <div className="l-iphone">
          <div className="l-glass">
            {SCREENS.map(({ shot, alt }, i) => <img key={shot} src={`/shots/${shot}.webp`} width={786} height={1704} alt={alt} aria-hidden={i !== at} data-on={i === at || undefined} loading="lazy" />)}
            <div className="l-status" aria-hidden="true">
              <b>9:41</b><i />
              <svg viewBox="0 0 78 14" fill="currentColor">
                <rect x="0" y="9" width="3.2" height="5" rx="1" /><rect x="5" y="6.5" width="3.2" height="7.5" rx="1" /><rect x="10" y="3.5" width="3.2" height="10.5" rx="1" /><rect x="15" y="0.5" width="3.2" height="13.5" rx="1" />
                <path d="M34 3.2c2.5 0 4.8 1 6.5 2.6l1.3-1.4A11.300 11.300 0 0 0 34 1.200c-3 0-5.800 1.200-7.800 3.200l1.300 1.400A9.400 9.400 0 0 1 34 3.200Zm0 4.300c1.400 0 2.600.5 3.600 1.400l1.300-1.400A7.200 7.200 0 0 0 34 5.600c-1.900 0-3.600.7-4.900 1.900l1.300 1.400c1-.9 2.200-1.400 3.600-1.400Zm2 3.200L34 13l-2-2.300a3 3 0 0 1 4 0Z" />
                <rect x="50.500" y="1" width="23" height="12" rx="3.600" fill="none" stroke="currentColor" opacity="0.4" /><rect x="52.200" y="2.700" width="19.600" height="8.600" rx="2.200" /><path d="M75 5v4c.8-.3 1.400-1.100 1.400-2S75.800 5.300 75 5Z" opacity="0.5" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

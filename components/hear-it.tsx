"use client";
import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

/** Plays a real clip made with the same voice models the app uses. */
export function HearIt({ src = "/hello-hi.mp3", children = "Hear it in Hindi" }: { src?: string; children?: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <button type="button" className="l-hear" onClick={() => (playing ? audio.current!.pause() : audio.current!.play().catch(() => {}))}>
      <i>{playing ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}</i>
      {playing ? "Playing" : children}
      <audio ref={audio} src={src} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </button>
  );
}

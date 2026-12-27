"use client";
import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

/** Plays the Hindi line from the banner, spoken by the same voice model the app uses. */
export function HearIt() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  return (
    <button type="button" className="l-hear" onClick={() => (playing ? audio.current!.pause() : audio.current!.play().catch(() => {}))}>
      <i>{playing ? <Pause size={16} fill="currentColor" aria-hidden="true" /> : <Play size={16} fill="currentColor" aria-hidden="true" />}</i>
      {playing ? "Playing" : "Hear it in Hindi"}
      <audio ref={audio} src="/hello-hi.mp3" preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </button>
  );
}

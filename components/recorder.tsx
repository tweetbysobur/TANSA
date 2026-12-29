"use client";
import { ArrowUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const LIMIT = 29; // seconds, under the speech API's 30
const BARS = 48;

type Session = { media: MediaRecorder; audio: AudioContext; timer: ReturnType<typeof setInterval>; keep: boolean };

/** Records a voice note and draws the real microphone level while it does. */
export function useRecorder(onNote: (note: Blob) => void, onError: (message: string) => void) {
  const [active, setActive] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const wave = useRef<HTMLDivElement>(null);
  const session = useRef<Session | null>(null);
  const starting = useRef(false);
  const left = useRef(false);
  const deliver = useRef(onNote);
  deliver.current = onNote;

  function stop(keep: boolean) {
    const current = session.current;
    if (!current) return;
    current.keep = keep;
    current.media.stop();
  }

  async function start() {
    if (session.current || starting.current) return;
    starting.current = true;
    onError("");
    // Created inside the tap, or iPhones leave it silent.
    const audio = new AudioContext();
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      await audio.resume();
    } catch {
      starting.current = false;
      audio.close();
      return onError("Allow microphone access, then tap again.");
    }
    // They may have left the chat while the phone was asking for access.
    if (left.current) {
      starting.current = false;
      stream.getTracks().forEach((track) => track.stop());
      audio.close();
      return;
    }
    const analyser = audio.createAnalyser();
    analyser.fftSize = 512;
    audio.createMediaStreamSource(stream).connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    const levels = Array<number>(BARS).fill(0.1);
    const chunks: Blob[] = [];
    const media = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
    const began = Date.now();
    const timer = setInterval(() => {
      analyser.getByteTimeDomainData(samples);
      const loud = Math.sqrt(samples.reduce((sum, v) => sum + (v - 128) ** 2, 0) / samples.length) / 128;
      levels.push(Math.min(1, 0.1 + loud * 4));
      levels.shift();
      wave.current?.childNodes.forEach((bar, i) => ((bar as HTMLElement).style.transform = `scaleY(${levels[i]})`));
      const elapsed = Math.floor((Date.now() - began) / 1000);
      setSeconds(elapsed);
      if (elapsed >= LIMIT) stop(true);
    }, 80);
    const current: Session = { media, audio, timer, keep: false };
    media.ondataavailable = (event) => chunks.push(event.data);
    media.onstop = () => {
      clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      audio.close();
      session.current = null;
      setActive(false);
      if (current.keep) deliver.current(new Blob(chunks, { type: media.mimeType }));
    };
    media.start();
    session.current = current;
    starting.current = false;
    setSeconds(0);
    setActive(true);
  }

  // Leaving the chat throws the recording away.
  useEffect(() => {
    left.current = false;
    return () => {
      left.current = true;
      stop(false);
    };
  }, []);

  return { active, seconds, wave, start, cancel: () => stop(false), send: () => stop(true) };
}

export function Recorder({ seconds, wave, cancel, send }: ReturnType<typeof useRecorder>) {
  return (
    <div className="recording">
      <button type="button" className="plus glass" aria-label="Discard recording" onClick={cancel}><X size={24} strokeWidth={1.8} /></button>
      <div className="pill glass">
        <span className="sr" role="status">Recording</span>
        <div className="wave" ref={wave} aria-hidden="true">{Array.from({ length: BARS }, (_, i) => <i key={i} />)}</div>
        <span className="clock">0:{String(seconds).padStart(2, "0")}</span>
        <button type="button" className="send" aria-label="Stop and send" autoFocus onClick={send}><ArrowUp size={22} strokeWidth={2.4} /></button>
      </div>
    </div>
  );
}

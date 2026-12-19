import { useEffect, useRef, useState } from 'react';

// Soft plucked-string loop synthesised with Web Audio (Karplus-Strong). Starts only after the visitor clicks.
const NOTES = [220, 261.63, 329.63, 392, 329.63, 261.63, 293.66, 349.23, 440, 349.23, 293.66, 246.94];

export default function SoundToggle({ className = '' }) {
  const [on, setOn] = useState(false);
  const ctxRef = useRef(null);
  const timer = useRef(null);
  const step = useRef(0);

  const pluck = (ctx, freq, gainNode) => {
    const sr = ctx.sampleRate;
    const n = Math.floor(sr / freq);
    const dur = 2.2;
    const buf = ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const d = buf.getChannelData(0);
    const ring = Array.from({ length: n }, () => Math.random() * 2 - 1);
    for (let i = 0; i < d.length; i++) {
      const k = i % n;
      const next = ring[(k + 1) % n];
      ring[k] = 0.4975 * (ring[k] + next);
      d[i] = ring[k] * Math.max(0, 1 - i / d.length);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(gainNode);
    src.start();
  };

  const start = () => {
    const ctx = ctxRef.current || new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    ctx.resume();
    const gain = ctx.createGain();
    gain.gain.value = 0.12; // quiet on purpose
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;
    gain.connect(lp).connect(ctx.destination);
    timer.current = setInterval(() => {
      pluck(ctx, NOTES[step.current % NOTES.length], gain);
      step.current++;
    }, 900);
    ctxRef.current._gain = gain;
  };

  const stop = () => {
    clearInterval(timer.current);
    ctxRef.current?._gain?.disconnect();
  };

  useEffect(() => () => { clearInterval(timer.current); ctxRef.current?.close(); }, []);

  const toggle = () => { on ? stop() : start(); setOn(!on); };

  return (
    <button onClick={toggle} aria-pressed={on} aria-label={on ? 'Turn music off' : 'Turn music on'}
      title={on ? 'Music on' : 'Music off'}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-walnut/30 text-walnut transition hover:bg-walnut hover:text-cream ${className}`}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
        {!on && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GuitarArt from './GuitarArt.jsx';

const SLIDES = [
  { title: 'Wood that remembers every note', text: 'Acoustic guitars from solid tonewoods, set up by hand and ready to play the day they arrive.', cta: 'Explore Guitars', to: '/guitars', bg: 'from-espresso via-walnut to-[#7a4a2b]', tone: 'warm' },
  { title: 'Plug in. Turn it up.', text: 'Strats, Les Pauls and bass guitars with the amps and pedals to make them sing.', cta: 'Discover Collection', to: '/guitars?category=Electric%20Guitar', bg: 'from-charcoal via-[#2b211b] to-[#4a3123]', tone: 'dark' },
  { title: 'Everything between the strings', text: 'Strings, picks, straps, tuners and cases chosen by working musicians.', cta: 'Shop Accessories', to: '/accessories', bg: 'from-[#3b2415] via-[#5B3A24] to-[#8a5a34]', tone: 'warm' },
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section className="relative overflow-hidden" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-roledescription="carousel" aria-label="Featured collections">
      <div className="relative h-[34rem] sm:h-[32rem]">
        {SLIDES.map((s, n) => (
          <div key={s.title} aria-hidden={n !== i} className={`absolute inset-0 bg-gradient-to-br ${s.bg} transition-opacity duration-1000 ${n === i ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
            <div className="container-x grid h-full items-center gap-6 md:grid-cols-2">
              <div className="text-cream">
                <h1 className="max-w-xl font-display text-4xl font-semibold leading-tight !text-cream sm:text-6xl">{s.title}</h1>
                <p className="mt-4 max-w-md text-base text-cream/80 sm:text-lg">{s.text}</p>
                <Link to={s.to} tabIndex={n === i ? 0 : -1} className="btn-gold mt-7 !px-8 !py-3 text-base">{s.cta}</Link>
              </div>
              <div className="relative hidden h-full items-center justify-center md:flex">
                <div className="absolute h-72 w-72 rounded-full bg-gold/15 blur-2xl" />
                <GuitarArt tone={s.tone} className="relative h-[26rem] w-auto rotate-[14deg] drop-shadow-[0_25px_30px_rgba(0,0,0,.45)]" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.title} onClick={() => setI(n)} aria-label={`Show slide ${n + 1}`} aria-current={n === i} className={`h-2 rounded-full transition-all ${n === i ? 'w-8 bg-gold' : 'w-2 bg-cream/50'}`} />
        ))}
      </div>
    </section>
  );
}

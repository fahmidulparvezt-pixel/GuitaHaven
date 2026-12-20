import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GuitarArt from './GuitarArt.jsx';
import { Chevron } from './Icons.jsx';

const SLIDES = [
  {
    image: '/images/hero/hero-1.webp',
    alt: 'Acoustic guitar resting on a wooden surface in warm light',
    position: '70% 50%',
    title: 'Wood that remembers every note',
    text: 'Acoustic guitars from solid tonewoods, set up by hand and ready to play the day they arrive.',
    cta: 'Explore Guitars',
    to: '/guitars',
    bg: 'from-espresso via-walnut to-[#7a4a2b]',
    tone: 'warm',
  },
  {
    image: '/images/hero/hero-2.webp',
    alt: 'Electric guitar in dramatic low light',
    position: '70% 50%',
    title: 'Plug in. Turn it up.',
    text: 'Strats, Les Pauls and bass guitars with the amps and pedals to make them sing.',
    cta: 'Discover Collection',
    to: '/guitars?category=Electric%20Guitar',
    bg: 'from-charcoal via-[#2b211b] to-[#4a3123]',
    tone: 'dark',
  },
  {
    image: '/images/hero/hero-3.webp',
    alt: 'Close-up of guitar strings and accessories',
    position: '70% 50%',
    title: 'Everything between the strings',
    text: 'Strings, picks, straps, tuners and cases chosen by working musicians.',
    cta: 'Shop Accessories',
    to: '/accessories',
    bg: 'from-[#3b2415] via-[#5B3A24] to-[#8a5a34]',
    tone: 'warm',
  },
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [broken, setBroken] = useState({});
  const count = SLIDES.length;

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % count), 6500);
    return () => clearInterval(t);
  }, [paused, count]);

  const go = (n) => setI((n + count) % count);

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      <div className="relative h-[34rem] sm:h-[36rem] lg:h-[40rem]">
        {SLIDES.map((s, n) => {
          const active = n === i;
          const hasImage = s.image && !broken[n];
          return (
            <div
              key={s.title}
              aria-hidden={!active}
              className={`absolute inset-0 bg-gradient-to-br ${s.bg} transition-opacity duration-1000 ${active ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
            >
              {hasImage && (
                <>
                  <img
                    src={s.image}
                    alt={s.alt}
                    loading={n === 0 ? 'eager' : 'lazy'}
                    fetchPriority={n === 0 ? 'high' : 'auto'}
                    decoding="async"
                    onError={() => setBroken((b) => ({ ...b, [n]: true }))}
                    style={{ objectPosition: s.position }}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[8000ms] ease-out ${active ? 'scale-100' : 'scale-110'}`}
                  />
                  {/* dark warm overlay so the text stays readable on any photo */}
                  <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/55 to-espresso/10" />
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-espresso/60 to-transparent" />
                </>
              )}

              <div className="container-x relative z-10 grid h-full items-center gap-6 md:grid-cols-2">
                <div className="text-cream">
                  <h1 className="max-w-xl font-display text-4xl font-semibold leading-tight !text-cream sm:text-6xl">{s.title}</h1>
                  <p className="mt-4 max-w-md text-base text-cream/85 sm:text-lg">{s.text}</p>
                  <Link to={s.to} tabIndex={active ? 0 : -1} className="btn-gold mt-7 !px-8 !py-3 text-base">{s.cta}</Link>
                </div>
                {/* illustration is only the fallback when the photo is missing */}
                {!hasImage && (
                  <div className="relative hidden h-full items-center justify-center md:flex">
                    <div className="absolute h-72 w-72 rounded-full bg-gold/15 blur-2xl" />
                    <GuitarArt tone={s.tone} className="relative h-[26rem] w-auto rotate-[14deg] drop-shadow-[0_25px_30px_rgba(0,0,0,.45)]" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-espresso/50 text-cream backdrop-blur transition hover:bg-espresso/80 sm:flex">
        <Chevron className="h-5 w-5 rotate-90" />
      </button>
      <button onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-espresso/50 text-cream backdrop-blur transition hover:bg-espresso/80 sm:flex">
        <Chevron className="h-5 w-5 -rotate-90" />
      </button>

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.title} onClick={() => setI(n)} aria-label={`Show slide ${n + 1}`} aria-current={n === i} className={`h-2 rounded-full transition-all ${n === i ? 'w-8 bg-gold' : 'w-2 bg-cream/50'}`} />
        ))}
      </div>
    </section>
  );
}
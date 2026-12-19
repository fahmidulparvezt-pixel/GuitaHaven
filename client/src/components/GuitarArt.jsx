// Vector guitar illustration, used for the hero and as a graceful fallback when a product has no photo.
export default function GuitarArt({ className = '', tone = 'warm' }) {
  const body = tone === 'dark' ? '#3a2417' : '#a8672f';
  const top = tone === 'dark' ? '#4b2f1f' : '#c98a4b';
  return (
    <svg viewBox="0 0 200 420" className={className} role="img" aria-label="Acoustic guitar illustration">
      <rect x="93" y="10" width="14" height="40" rx="3" fill="#2E1B10" />
      <rect x="82" y="2" width="36" height="34" rx="8" fill="#5B3A24" />
      {[10, 20, 30].map((y) => (<g key={y}><circle cx="78" cy={y + 3} r="3" fill="#D8B677" /><circle cx="122" cy={y + 3} r="3" fill="#D8B677" /></g>))}
      <rect x="92" y="34" width="16" height="190" fill="#3b2415" />
      {[70, 100, 128, 154, 178, 200].map((y) => (<line key={y} x1="92" x2="108" y1={y} y2={y} stroke="#D8B677" strokeWidth="1.2" />))}
      <path d="M100 205 C40 205 28 250 52 280 C20 310 22 390 100 405 C178 390 180 310 148 280 C172 250 160 205 100 205Z" fill={body} />
      <path d="M100 212 C48 212 38 252 58 280 C32 308 34 380 100 396 C166 380 168 308 142 280 C162 252 152 212 100 212Z" fill={top} opacity=".9" />
      <circle cx="100" cy="300" r="26" fill="#1F1C19" />
      <circle cx="100" cy="300" r="30" fill="none" stroke="#D8B677" strokeWidth="2" />
      <rect x="78" y="352" width="44" height="9" rx="3" fill="#2E1B10" />
      {[96, 98.5, 101, 103.5].map((x) => (<line key={x} x1={x} x2={x} y1="36" y2="356" stroke="#F7F0E3" strokeWidth=".6" opacity=".8" />))}
    </svg>
  );
}

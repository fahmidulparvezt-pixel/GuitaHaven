import { Link } from 'react-router-dom';

export default function Breadcrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-walnut/70">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li><Link to="/" className="hover:text-gold">Home</Link></li>
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-1.5">
            <span aria-hidden>/</span>
            {it.to && i < items.length - 1 ? <Link to={it.to} className="hover:text-gold">{it.label}</Link> : <span aria-current="page" className="text-espresso">{it.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

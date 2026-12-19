import { useState } from 'react';
import { imgUrl } from '../api.js';
import GuitarArt from './GuitarArt.jsx';

export default function ProductImage({ product, src, className = '', alt }) {
  const [broken, setBroken] = useState(false);
  const source = src ?? product?.images?.[0];
  if (!source || broken)
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-beige to-sand/70 ${className}`}>
        <GuitarArt className="h-4/5 w-auto opacity-90" tone={product?.type === 'accessory' ? 'dark' : 'warm'} />
      </div>
    );
  return <img src={imgUrl(source)} alt={alt || product?.name || ''} loading="lazy" onError={() => setBroken(true)} className={`object-cover ${className}`} />;
}

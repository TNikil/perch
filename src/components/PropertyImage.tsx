/* eslint-disable @next/next/no-img-element */
export default function PropertyImage({ url, category, alt, className = '' }: { url?: string; category: string; alt: string; className?: string }) {
  if (url) return <img src={url} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  const land = category === 'land' || category === 'agricultural';
  const s = { fill: 'white', stroke: '#1D3FA6', strokeWidth: 3, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={alt} preserveAspectRatio="xMidYMid slice" className={`h-full w-full ${className}`}>
      <rect width="400" height="300" fill="#E6EAF2" />
      {land ? (
        <g fill="none" stroke="#B3BDD1" strokeWidth="2">
          <path d="M-10 200 C 80 160, 160 230, 260 180 S 380 160, 420 190" />
          <path d="M-10 232 C 90 192, 170 262, 270 212 S 380 192, 420 222" />
          <path d="M-10 264 C 90 224, 170 294, 270 244 S 380 224, 420 254" />
          <path d="M120 80 L280 62 L312 142 L150 168 Z" stroke="#1D3FA6" strokeWidth="3" strokeDasharray="9 7" />
        </g>
      ) : (
        <g>
          <line x1="40" y1="210" x2="360" y2="210" stroke="#B3BDD1" strokeWidth="2" />
          {category === 'apartment' ? (
            <>
              <rect x="110" y="70" width="90" height="140" {...s} />
              <rect x="200" y="110" width="90" height="100" {...s} />
              <path d="M130 100h50M130 130h50M130 160h50M220 140h50M220 170h50" stroke="#B3BDD1" strokeWidth="3" />
            </>
          ) : category === 'commercial' ? (
            <>
              <rect x="90" y="120" width="220" height="90" {...s} />
              <path d="M80 120h240l-14-30H94z" {...s} fill="#F0B31A" />
              <rect x="150" y="150" width="100" height="60" fill="#E6EAF2" stroke="#1D3FA6" strokeWidth="3" />
            </>
          ) : category === 'industrial' ? (
            <>
              <path d="M70 210V130l50-30v30l50-30v30l50-30v30l50-30v30l30-0V210Z" {...s} />
              <rect x="170" y="160" width="60" height="50" fill="#E6EAF2" stroke="#1D3FA6" strokeWidth="3" />
            </>
          ) : (
            <>
              <path d="M110 210V130l90-62 90 62v80Z" {...s} />
              <rect x="178" y="150" width="44" height="60" fill="#E6EAF2" stroke="#1D3FA6" strokeWidth="3" />
              <rect x="125" y="145" width="30" height="28" fill="#E6EAF2" stroke="#1D3FA6" strokeWidth="3" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}

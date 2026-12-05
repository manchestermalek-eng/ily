import React, { useState } from 'react';

const SAKURA_TREE_SRC = '/src/assets/images/sakura_tree_backdrop_1796461992563.jpg';

interface FallingElementSpec {
  left: string;
  topOffset: string;
  delay: string;
  duration: string;
  driftX: string;
  rotate: string;
  opacity: number;
  size: number;
  kind: 'petal' | 'leaf';
  variant: 'a' | 'b';
  fill: string;
}

const FALLING_ITEMS: FallingElementSpec[] = [
  { left: '92%', topOffset: '4%', delay: '-1s', duration: '13s', driftX: '-160px', rotate: '310deg', opacity: 0.65, size: 16, kind: 'petal', variant: 'a', fill: '#D8B4B8' },
  { left: '84%', topOffset: '8%', delay: '-6s', duration: '15s', driftX: '-140px', rotate: '-260deg', opacity: 0.55, size: 14, kind: 'leaf', variant: 'b', fill: '#9E8E91' },
  { left: '78%', topOffset: '2%', delay: '-3s', duration: '14s', driftX: '-120px', rotate: '280deg', opacity: 0.6, size: 15, kind: 'petal', variant: 'a', fill: '#E4C4C8' },
  { left: '71%', topOffset: '12%', delay: '-9s', duration: '16s', driftX: '-150px', rotate: '-320deg', opacity: 0.5, size: 13, kind: 'petal', variant: 'b', fill: '#C99DA3' },
  { left: '64%', topOffset: '6%', delay: '-4s', duration: '17s', driftX: '-110px', rotate: '240deg', opacity: 0.52, size: 17, kind: 'petal', variant: 'a', fill: '#D8B4B8' },
  { left: '58%', topOffset: '10%', delay: '-11s', duration: '15s', driftX: '-95px', rotate: '-230deg', opacity: 0.45, size: 12, kind: 'leaf', variant: 'b', fill: '#8C7F82' },
  { left: '52%', topOffset: '3%', delay: '-7s', duration: '18s', driftX: '-130px', rotate: '300deg', opacity: 0.48, size: 14, kind: 'petal', variant: 'a', fill: '#E4C4C8' },
  { left: '44%', topOffset: '8%', delay: '-2s', duration: '16s', driftX: '-105px', rotate: '-280deg', opacity: 0.44, size: 13, kind: 'petal', variant: 'b', fill: '#D8B4B8' },
  { left: '36%', topOffset: '5%', delay: '-12s', duration: '19s', driftX: '-90px', rotate: '250deg', opacity: 0.42, size: 15, kind: 'petal', variant: 'a', fill: '#C99DA3' },
  { left: '28%', topOffset: '2%', delay: '-5s', duration: '15s', driftX: '-75px', rotate: '-240deg', opacity: 0.4, size: 12, kind: 'leaf', variant: 'b', fill: '#9E8E91' },
  { left: '18%', topOffset: '7%', delay: '-8s', duration: '17s', driftX: '-65px', rotate: '270deg', opacity: 0.46, size: 14, kind: 'petal', variant: 'a', fill: '#D8B4B8' },
  { left: '10%', topOffset: '4%', delay: '-10s', duration: '16s', driftX: '-45px', rotate: '-260deg', opacity: 0.42, size: 13, kind: 'petal', variant: 'b', fill: '#E4C4C8' },
  { left: '88%', topOffset: '18%', delay: '-13s', duration: '14s', driftX: '-185px', rotate: '340deg', opacity: 0.58, size: 18, kind: 'petal', variant: 'a', fill: '#C99DA3' },
  { left: '75%', topOffset: '15%', delay: '-0.5s', duration: '16s', driftX: '-135px', rotate: '-300deg', opacity: 0.52, size: 15, kind: 'leaf', variant: 'b', fill: '#8C7F82' },
  { left: '61%', topOffset: '14%', delay: '-14s', duration: '18s', driftX: '-115px', rotate: '290deg', opacity: 0.48, size: 16, kind: 'petal', variant: 'a', fill: '#D8B4B8' },
  { left: '47%', topOffset: '16%', delay: '-4.5s', duration: '15s', driftX: '-90px', rotate: '-250deg', opacity: 0.45, size: 14, kind: 'petal', variant: 'b', fill: '#E4C4C8' },
  { left: '31%', topOffset: '12%', delay: '-7.5s', duration: '17s', driftX: '-80px', rotate: '260deg', opacity: 0.42, size: 15, kind: 'petal', variant: 'a', fill: '#D8B4B8' },
  { left: '81%', topOffset: '22%', delay: '-15s', duration: '15s', driftX: '-170px', rotate: '-310deg', opacity: 0.55, size: 14, kind: 'petal', variant: 'b', fill: '#C99DA3' },
  { left: '68%', topOffset: '20%', delay: '-2.5s', duration: '14s', driftX: '-125px', rotate: '275deg', opacity: 0.5, size: 12, kind: 'leaf', variant: 'a', fill: '#9E8E91' },
  { left: '95%', topOffset: '12%', delay: '-8.5s', duration: '16s', driftX: '-190px', rotate: '-290deg', opacity: 0.6, size: 16, kind: 'petal', variant: 'b', fill: '#D8B4B8' },
];

export const SakuraAtmosphere: React.FC = () => {
  const [treeFailed, setTreeFailed] = useState(false);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 top-16 overflow-hidden z-0"
    >
      {/* Full-viewport Cherry Blossom Tree Backdrop */}
      {!treeFailed ? (
        <img
          src={SAKURA_TREE_SRC}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setTreeFailed(true)}
          className="w-full h-full object-cover object-right-top opacity-90"
        />
      ) : (
        <svg
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMaxYMin slice"
          className="w-full h-full opacity-50"
        >
          <path
            d="M1340 900C1320 680 1280 520 1200 390C1100 230 940 150 620 140"
            stroke="#3B3135"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <circle cx="880" cy="180" r="32" fill="#D8B4B8" fillOpacity="0.6" />
          <circle cx="1020" cy="220" r="40" fill="#EFE4E6" fillOpacity="0.8" />
          <circle cx="720" cy="145" r="28" fill="#D8B4B8" fillOpacity="0.55" />
        </svg>
      )}

      {/* Subtle atmospheric light veil to preserve foreground readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(120deg, rgba(255,255,255,0.58) 0%, rgba(255,255,255,0.28) 55%, rgba(247,236,238,0.22) 100%)',
        }}
      />

      {/* Moving falling cherry blossom petals & leaves drifting from the tree */}
      {FALLING_ITEMS.map((item, idx) => (
        <svg
          key={idx}
          viewBox="0 0 24 24"
          width={item.size}
          height={item.size}
          className={`${
            item.variant === 'a' ? 'sakura-petal-a' : 'sakura-petal-b'
          } absolute`}
          style={
            {
              left: item.left,
              top: item.topOffset,
              '--petal-delay': item.delay,
              '--petal-duration': item.duration,
              '--petal-drift-x': item.driftX,
              '--petal-rotate': item.rotate,
              '--petal-opacity': String(item.opacity),
            } as React.CSSProperties
          }
        >
          {item.kind === 'petal' ? (
            /* Notched cherry blossom petal silhouette */
            <path
              d="M12 2.5C15.8 5.2 18.2 9.4 17.5 14C16.9 17.6 14.5 20.5 12 21.6C9.5 20.5 7.1 17.6 6.5 14C5.8 9.4 8.2 5.2 12 2.5ZM12 2.5L11.2 5.2L12.8 5.2L12 2.5Z"
              fill={item.fill}
            />
          ) : (
            /* Delicate cherry blossom leaf silhouette */
            <path
              d="M12 2C16.2 6.4 17.4 12.6 12 21.5C6.6 12.6 7.8 6.4 12 2Z"
              fill={item.fill}
            />
          )}
        </svg>
      ))}
    </div>
  );
};

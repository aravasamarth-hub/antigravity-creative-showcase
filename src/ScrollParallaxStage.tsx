// SPDX-License-Identifier: MIT
import React, { useEffect, useRef, useState } from 'react';

export interface ScrollParallaxStageProps {
  title?: string;
  subtitle?: string;
  accentColor?: string;
  bgColor?: string;
  depth?: number;
}

export const ScrollParallaxStage: React.FC<ScrollParallaxStageProps> = ({
  title = 'Architectural Rhythm',
  subtitle = 'Depth-layered editorial storytelling synchronized to scroll progression.',
  accentColor = '#b45309',
  bgColor = '#f5f0e8',
  depth = 48,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const onScroll = () => {
      if (!ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const total = window.innerHeight + r.height;
      const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / Math.max(1, total)));
      setProgress(p);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const shift = reduced ? 0 : (progress - 0.5) * depth;

  return (
    <div
      ref={ref}
      style={{
        background: bgColor,
        color: '#1c1917',
        borderRadius: 16,
        padding: '32px 24px',
        overflow: 'hidden',
        position: 'relative',
        border: '1px solid rgba(28,25,23,0.12)',
      }}
    >
      <div
        style={{
          transform: `translate3d(0, ${(-shift).toFixed(1)}px, 0)`,
          transition: 'transform 80ms linear',
        }}
      >
        <div style={{ fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase', color: accentColor, fontWeight: 600 }}>
          Chapter Progress {(progress * 100).toFixed(0)}%
        </div>
        <h3 style={{ margin: '8px 0 6px', fontSize: 28, letterSpacing: '-0.02em' }}>{title}</h3>
        <p style={{ margin: 0, maxWidth: 480, opacity: 0.78 }}>{subtitle}</p>
      </div>
      <div
        aria-hidden
        style={{
          marginTop: 20,
          height: 6,
          borderRadius: 99,
          background: 'rgba(28,25,23,0.09)',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${Math.round(progress * 100)}%`, height: '100%', background: accentColor }} />
      </div>
    </div>
  );
};

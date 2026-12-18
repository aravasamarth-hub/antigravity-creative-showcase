// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

export interface ApertureDialStageProps {
  value?: number;
  label?: string;
  className?: string;
}

/**
 * Precision mechanical aperture dial + staggered SVG waveform ticks.
 * Inspired by tactile instrument gauges; 100% original SVG + Anime.js implementation.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const ApertureDialStage: React.FC<ApertureDialStageProps> = ({
  value = 50,
  label = '50mm f/1.2',
  className = '',
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const ticks = svg.querySelectorAll<SVGLineElement>('[data-dial-tick]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ticks.forEach((t) => {
        t.style.opacity = '1';
      });
      return;
    }
    const anim = animate(ticks, {
      opacity: [0.18, 1],
      scaleY: [0.6, 1],
      ease: 'outQuad',
      duration: 650,
      delay: stagger(18, { from: 'center' }),
    });
    return () => {
      if (anim && typeof anim.pause === 'function') anim.pause();
    };
  }, [value]);

  const tickCount = 36;
  return (
    <div className={className} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <svg ref={svgRef} width="220" height="220" viewBox="0 0 220 220" role="img" aria-label={`Aperture dial ${label}`}>
        <circle cx="110" cy="110" r="94" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1.5" />
        <circle cx="110" cy="110" r="64" fill="none" stroke="#b67b3a" strokeWidth="2" strokeDasharray={`${(value / 100) * 402} 402`} transform="rotate(-90 110 110)" />
        {Array.from({ length: tickCount }).map((_, i) => {
          const deg = (360 / tickCount) * i;
          const major = i % 3 === 0;
          return (
            <g key={i} transform={`rotate(${deg} 110 110)`}>
              <line
                data-dial-tick
                x1="110"
                y1={major ? '18' : '24'}
                x2="110"
                y2="34"
                stroke="currentColor"
                strokeWidth={major ? '2' : '1'}
                strokeOpacity={major ? '0.85' : '0.45'}
                style={{ transformOrigin: '110px 26px' }}
              />
            </g>
          );
        })}
        <text x="110" y="108" textAnchor="middle" fill="currentColor" fontSize="18" fontWeight="600" fontFamily="monospace">
          {label}
        </text>
        <text x="110" y="128" textAnchor="middle" fill="currentColor" fillOpacity="0.6" fontSize="11" fontFamily="monospace">
          APERTURE {value}%
        </text>
      </svg>
    </div>
  );
};

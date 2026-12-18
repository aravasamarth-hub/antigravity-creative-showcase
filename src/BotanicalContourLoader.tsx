// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import { animate } from 'animejs';

export interface BotanicalContourLoaderProps {
  size?: number;
  label?: string;
  className?: string;
}

/**
 * SVG path-drawing editorial loader & emblem contour animation.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const BotanicalContourLoader: React.FC<BotanicalContourLoaderProps> = ({
  size = 120,
  label = 'Loading Atelier',
  className = '',
}) => {
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    p.style.strokeDasharray = String(len);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      p.style.strokeDashoffset = '0';
      return;
    }
    p.style.strokeDashoffset = String(len);
    const anim = animate(p, {
      strokeDashoffset: [len, 0],
      ease: 'inOutSine',
      duration: 1600,
      loop: true,
      alternate: true,
    });
    return () => {
      if (anim && typeof anim.pause === 'function') anim.pause();
    };
  }, []);

  return (
    <div className={className} style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 8 }} role="status" aria-label={label}>
      <svg width={size} height={size} viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="52" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
        <path
          ref={pathRef}
          d="M60 16 C76 34, 92 48, 60 104 C28 48, 44 34, 60 16 Z M60 28 L60 98 M44 54 C52 60, 56 64, 60 70 M76 46 C68 52, 64 56, 60 62"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.7 }}>{label}</span>
    </div>
  );
};

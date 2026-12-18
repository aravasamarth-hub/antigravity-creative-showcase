// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

export interface KineticSplitRevealProps {
  lines: string[];
  className?: string;
  staggerMs?: number;
  durationMs?: number;
}

/**
 * Editorial masked line-by-line typography reveal with reduced-motion fallback.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const KineticSplitReveal: React.FC<KineticSplitRevealProps> = ({
  lines,
  className = '',
  staggerMs = 75,
  durationMs = 720,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const targets = el.querySelectorAll<HTMLElement>('[data-kinetic-line]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      targets.forEach((t) => {
        t.style.transform = 'translateY(0)';
        t.style.opacity = '1';
      });
      return;
    }
    const anim = animate(targets, {
      translateY: ['110%', '0%'],
      opacity: [0, 1],
      ease: 'outExpo',
      duration: durationMs,
      delay: stagger(staggerMs),
    });
    return () => {
      if (anim && typeof anim.pause === 'function') anim.pause();
    };
  }, [lines, staggerMs, durationMs]);

  return (
    <div ref={rootRef} className={className}>
      {lines.map((line, i) => (
        <span key={i} style={{ display: 'block', overflow: 'hidden' }}>
          <span
            data-kinetic-line
            style={{
              display: 'inline-block',
              transform: 'translateY(110%)',
              opacity: 0,
              willChange: 'transform, opacity',
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </div>
  );
};

// SPDX-License-Identifier: MIT
import React, { useEffect, useState } from 'react';

export interface CurtainPageTransitionProps {
  scenes?: { label: string; headline: string; tone: string; ink: string }[];
  durationMs?: number;
  easing?: string;
}

const DEFAULT_SCENES = [
  { label: '01 · Daylight', headline: 'Travertine Studio Light', tone: '#ede7dc', ink: '#1d1b18' },
  { label: '02 · Graphite', headline: 'Anodized Optics Lab', tone: '#1c1d20', ink: '#f4f3ef' },
  { label: '03 · Forest', headline: 'Botanical Editorial', tone: '#e7efe8', ink: '#112a1d' },
];

export const CurtainPageTransition: React.FC<CurtainPageTransitionProps> = ({
  scenes = DEFAULT_SCENES,
  durationMs = 520,
  easing = 'cubic-bezier(0.76, 0, 0.24, 1)',
}) => {
  const [idx, setIdx] = useState(0);
  const [wiped, setWiped] = useState(false);

  const cycle = () => {
    setWiped(true);
    setTimeout(() => {
      setIdx(i => (i + 1) % scenes.length);
      setWiped(false);
    }, Math.min(350, durationMs * 0.6));
  };

  useEffect(() => {
    const id = setInterval(cycle, 2600);
    return () => clearInterval(id);
  }, [durationMs]);

  const s = scenes[idx];

  return (
    <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', background: s.tone, color: s.ink, padding: 28, minHeight: 168, border: '1px solid rgba(0,0,0,0.1)' }}>
      <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.7 }}>{s.label}</div>
      <div style={{ fontSize: 26, fontWeight: 600, marginTop: 8 }}>{s.headline}</div>
      <button onClick={cycle} style={{ marginTop: 14, padding: '6px 12px', borderRadius: 6, border: '1px solid currentColor', background: 'transparent', color: 'inherit', cursor: 'pointer' }}>
        Trigger Transition
      </button>
      <div
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          background: '#0f5c4d',
          transform: wiped ? 'translateY(0%)' : 'translateY(105%)',
          transition: `transform ${durationMs}ms ${easing}`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

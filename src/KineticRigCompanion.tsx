// SPDX-License-Identifier: MIT
import React, { useEffect, useState } from 'react';

export interface KineticRigCompanionProps {
  primaryColor?: string;
  accentColor?: string;
  speed?: number;
}

export const KineticRigCompanion: React.FC<KineticRigCompanionProps> = ({
  primaryColor = '#1e293b',
  accentColor = '#d97706',
  speed = 1,
}) => {
  const [gaze, setGaze] = useState({ x: 0, y: 0 });
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPulse(p => (p + 1) % 360);
    }, Math.max(25, Math.round(50 / Math.max(0.2, speed))));
    return () => clearInterval(id);
  }, [speed]);

  const onMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 10;
    setGaze({ x: nx, y: ny });
  };

  const bob = Math.sin((pulse * Math.PI) / 180) * 4;

  return (
    <svg viewBox="0 0 260 160" onMouseMove={onMove} style={{ width: '100%', height: 180, background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0' }}>
      <g transform={`translate(130, ${84 + bob})`}>
        <rect x="-46" y="-42" width="92" height="78" rx="22" fill={primaryColor} />
        <rect x="-34" y="-28" width="68" height="44" rx="12" fill="#0f172a" />
        <g transform={`translate(${gaze.x.toFixed(1)}, ${gaze.y.toFixed(1)})`}>
          <circle cx="-15" cy="-6" r="7" fill={accentColor} />
          <circle cx="15" cy="-6" r="7" fill={accentColor} />
          <circle cx="-13" cy="-8" r="2.5" fill="#fff" />
          <circle cx="17" cy="-8" r="2.5" fill="#fff" />
        </g>
        <path d="M -12 8 Q 0 15 12 8" stroke="#94a3b8" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
};

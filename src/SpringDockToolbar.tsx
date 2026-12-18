// SPDX-License-Identifier: MIT
import React, { useState } from 'react';

export interface SpringDockToolbarProps {
  items?: string[];
  accentColor?: string;
}

export const SpringDockToolbar: React.FC<SpringDockToolbarProps> = ({
  items = ['Dial', 'Shader', 'Stage', 'Physics', 'Export'],
  accentColor = '#0f5c4d',
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const [active, setActive] = useState(0);

  return (
    <div style={{ display: 'inline-flex', gap: 8, padding: '10px 14px', borderRadius: 14, background: '#fff', border: '1px solid #e2dfd7', boxShadow: '0 8px 24px rgba(0,0,0,0.06)' }}>
      {items.map((label, i) => {
        const dist = hovered === null ? 99 : Math.abs(hovered - i);
        const scale = dist === 0 ? 1.18 : dist === 1 ? 1.07 : 1;
        return (
          <button
            key={label}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => setActive(i)}
            style={{
              transform: `scale(${scale}) translateY(${dist === 0 ? -4 : 0}px)`,
              transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background-color 180ms ease',
              padding: '8px 14px',
              borderRadius: 10,
              border: '1px solid #e2dfd7',
              background: active === i ? accentColor : '#f7f5f0',
              color: active === i ? '#fff' : '#171717',
              cursor: 'pointer',
              fontWeight: 500,
              fontSize: 13,
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

// SPDX-License-Identifier: MIT
import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  accentHex?: string;
}

/**
 * Tactile spring-physics magnetic CTA & micro-interaction control.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  label,
  accentHex = '#1e4d3b',
  className = '',
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
    setOffset({ x: dx, y: dy });
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onPointerMove={handleMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
      className={className}
      style={{
        backgroundColor: accentHex,
        color: '#faf7f0',
        border: 'none',
        borderRadius: 9999,
        padding: '0.85rem 1.75rem',
        fontWeight: 600,
        cursor: 'pointer',
        minHeight: 44,
      }}
      {...(rest as Record<string, unknown>)}
    >
      {label}
    </motion.button>
  );
};

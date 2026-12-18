// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';

export interface GenerativeNoiseFieldProps {
  accentColor?: string;
  bgColor?: string;
  density?: number;
  speed?: number;
  paused?: boolean;
}

export const GenerativeNoiseField: React.FC<GenerativeNoiseFieldProps> = ({
  accentColor = '#0f5c4d',
  bgColor = '#f7f5f0',
  density = 36,
  speed = 1,
  paused = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0;
    let raf = 0;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 1.3;
      ctx.globalAlpha = 0.45;
      for (let i = 0; i < density; i++) {
        ctx.beginPath();
        const y0 = ((i + 0.5) / density) * h;
        for (let x = 0; x <= w; x += 14) {
          const wave = Math.sin(x * 0.014 + t + i * 0.25) * 16 + Math.cos(x * 0.008 - t * 0.7) * 9;
          const y = y0 + wave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      if (!paused && !reduced) {
        t += 0.025 * speed;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [accentColor, bgColor, density, speed, paused]);

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={240}
      style={{ width: '100%', height: 220, borderRadius: 12, display: 'block', border: '1px solid rgba(0,0,0,0.08)' }}
    />
  );
};

// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';

export interface AttractorParticleFieldProps {
  width?: number;
  height?: number;
  bgHex?: string;
  dotHex?: string;
  className?: string;
}

/**
 * High-DPI Canvas 2D curl/attractor particle field with pointer repulsion & offscreen pause.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const AttractorParticleField: React.FC<AttractorParticleFieldProps> = ({
  width = 640,
  height = 360,
  bgHex = '#111317',
  dotHex = '#f5b841',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const N = 260;
    const pts = Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2;
      const r = 40 + (i % 9) * 12;
      const ox = width / 2 + Math.cos(a) * r;
      const oy = height / 2 + Math.sin(a) * r * 0.72;
      return { x: ox, y: oy, ox, oy, vx: 0, vy: 0, size: 1.4 + (i % 3) * 0.65 };
    });

    const ptr = { x: -999, y: -999 };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * width;
      ptr.y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * height;
    };
    const onLeave = () => {
      ptr.x = -999;
      ptr.y = -999;
    };
    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(canvas);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t = 0;
    let raf = 0;
    const tick = () => {
      if (visible) {
        if (!reduced) t += 0.025;
        ctx.fillStyle = bgHex;
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = dotHex;

        for (const p of pts) {
          const tx = p.ox + Math.cos(t + p.oy * 0.02) * 8;
          const ty = p.oy + Math.sin(t + p.ox * 0.02) * 8;
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (!reduced && d2 < 6400 && d2 > 1) {
            const f = (1 - Math.sqrt(d2) / 80) * 3.4;
            p.vx += (dx / Math.sqrt(d2)) * f;
            p.vy += (dy / Math.sqrt(d2)) * f;
          }
          p.vx += (tx - p.x) * 0.06;
          p.vy += (ty - p.y) * 0.06;
          p.vx *= 0.85;
          p.vy *= 0.85;
          p.x += p.vx;
          p.y += p.vy;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reduced) raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [width, height, bgHex, dotHex]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: '100%', maxWidth: width, height: 'auto', borderRadius: 12 }}
      aria-label="Interactive particle constellation"
    />
  );
};

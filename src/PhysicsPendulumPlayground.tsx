// SPDX-License-Identifier: MIT
import React, { useEffect, useRef } from 'react';
import Matter from 'matter-js';

export interface PhysicsPendulumProps {
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Interactive Matter.js rigid-body physics cradle & orbital node interaction.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const PhysicsPendulumPlayground: React.FC<PhysicsPendulumProps> = ({
  width = 640,
  height = 360,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const engine = Matter.Engine.create();
    const world = engine.world;
    engine.gravity.y = 0.85;

    const balls: Matter.Body[] = [];
    const anchors: { x: number; y: number }[] = [];
    const count = 5;
    const radius = Math.max(16, Math.round(height * 0.08));
    const spacing = radius * 2 + 2;
    const startX = width / 2 - ((count - 1) * spacing) / 2;
    const anchorY = 26;
    const ropeLen = Math.round(height * 0.50);

    for (let i = 0; i < count; i++) {
      const ax = startX + i * spacing;
      const ay = anchorY;
      const bx = i === 0 ? ax - Math.round(ropeLen * 0.55) : ax;
      const by = i === 0 ? ay + Math.round(ropeLen * 0.82) : ay + ropeLen;
      const ball = Matter.Bodies.circle(bx, by, radius, {
        restitution: 0.96,
        friction: 0.0,
        frictionAir: 0.0008,
        density: 0.004,
      });
      const constraint = Matter.Constraint.create({
        pointA: { x: ax, y: ay },
        bodyB: ball,
        stiffness: 0.98,
        length: ropeLen,
      });
      anchors.push({ x: ax, y: ay });
      balls.push(ball);
      Matter.Composite.add(world, [ball, constraint]);
    }

    const mouse = Matter.Mouse.create(canvas);
    const mouseConstraint = Matter.MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Matter.Composite.add(world, mouseConstraint);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const draw = () => {
      if (!reduced) Matter.Engine.update(engine, 1000 / 60);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#efece6';
      ctx.fillRect(0, 0, width, height);

      // Structural anchor rail
      ctx.strokeStyle = 'rgba(17,17,17,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX - 36, anchorY);
      ctx.lineTo(startX + (count - 1) * spacing + 36, anchorY);
      ctx.stroke();

      balls.forEach((b, i) => {
        ctx.strokeStyle = '#111111';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(anchors[i].x, anchors[i].y);
        ctx.lineTo(b.position.x, b.position.y);
        ctx.stroke();

        ctx.fillStyle = i === 0 ? '#d94e28' : '#18181b';
        ctx.beginPath();
        ctx.arc(b.position.x, b.position.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reduced) raf = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(raf);
      Matter.World.clear(world, false);
      Matter.Engine.clear(engine);
    };
  }, [width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className={className}
      style={{ width: '100%', maxWidth: width, height: 'auto', borderRadius: 12, touchAction: 'none' }}
      aria-label="Interactive physics pendulum playground"
    />
  );
};

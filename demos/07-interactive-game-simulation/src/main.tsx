import React, { useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom/client';

interface Body { x: number; y: number; vx: number; vy: number; trail: { x: number; y: number }[]; }
interface Burst { x: number; y: number; vx: number; vy: number; life: number; }

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [launches, setLaunches] = useState(0);
  const angleRef = useRef(-0.42);
  const powerRef = useRef(5.4);
  const [angleDeg, setAngleDeg] = useState(-24);
  const [power, setPower] = useState(5.4);
  const launchFnRef = useRef<() => void>(() => {});

  useEffect(() => { angleRef.current = (angleDeg * Math.PI) / 180; }, [angleDeg]);
  useEffect(() => { powerRef.current = power; }, [power]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 500;
    const sun = { x: W * 0.52, y: H * 0.52, mass: 4800, r: 28 };
    let target = { x: W * 0.78, y: H * 0.34, r: 18 };
    const probes: Body[] = [{ x: 110, y: H * 0.65, vx: 4.9, vy: -2.1, trail: [] }];
    const bursts: Burst[] = [];

    const spawn = () => {
      const a = angleRef.current;
      const p = powerRef.current;
      probes.push({ x: 110, y: H * 0.65, vx: Math.cos(a) * p, vy: Math.sin(a) * p, trail: [] });
      setLaunches((l) => l + 1);
    };
    launchFnRef.current = spawn;

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') { e.preventDefault(); spawn(); }
    };
    window.addEventListener('keydown', onKey);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const tick = () => {
      ctx.fillStyle = '#141B29';
      ctx.fillRect(0, 0, W, H);

      // Orbital grid
      ctx.strokeStyle = 'rgba(253,230,138,0.08)';
      ctx.lineWidth = 1;
      for (let r = 80; r <= 320; r += 80) {
        ctx.beginPath();
        ctx.arc(sun.x, sun.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Gravity well star
      const grad = ctx.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, 58);
      grad.addColorStop(0, '#FDE68A');
      grad.addColorStop(0.5, 'rgba(253,230,138,0.28)');
      grad.addColorStop(1, 'rgba(253,230,138,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sun.x, sun.y, 58, 0, Math.PI * 2);
      ctx.fill();

      // Target beacon
      ctx.strokeStyle = '#FB7185';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
      ctx.stroke();

      // Launcher trajectory preview
      ctx.strokeStyle = 'rgba(253,230,138,0.45)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(110, H * 0.65);
      ctx.lineTo(110 + Math.cos(angleRef.current) * powerRef.current * 18, H * 0.65 + Math.sin(angleRef.current) * powerRef.current * 18);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = probes.length - 1; i >= 0; i--) {
        const b = probes[i];
        if (!reduced) {
          const dx = sun.x - b.x;
          const dy = sun.y - b.y;
          const dist2 = Math.max(dx * dx + dy * dy, 650);
          const f = sun.mass / dist2;
          const d = Math.sqrt(dist2);
          b.vx += (dx / d) * f;
          b.vy += (dy / d) * f;
          b.x += b.vx;
          b.y += b.vy;
          b.trail.push({ x: b.x, y: b.y });
          if (b.trail.length > 42) b.trail.shift();

          // Check beacon capture
          if (Math.hypot(b.x - target.x, b.y - target.y) < target.r + 7) {
            setScore((s) => s + 100);
            for (let k = 0; k < 18; k++) {
              const ka = (k / 18) * Math.PI * 2;
              bursts.push({ x: target.x, y: target.y, vx: Math.cos(ka) * 2.8, vy: Math.sin(ka) * 2.8, life: 28 });
            }
            target = {
              x: W * (0.66 + (Math.sin(Date.now() * 0.01) * 0.1 + 0.1)),
              y: H * (0.28 + (Math.cos(Date.now() * 0.01) * 0.18 + 0.18)),
              r: 18,
            };
            probes.splice(i, 1);
            continue;
          }
          if (d < sun.r || b.x < -50 || b.x > W + 50 || b.y < -50 || b.y > H + 50) {
            probes.splice(i, 1);
            continue;
          }
        }

        if (b.trail.length > 1) {
          ctx.strokeStyle = 'rgba(147,197,253,0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          b.trail.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
          ctx.stroke();
        }
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const pt = bursts[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= 1;
        ctx.fillStyle = `rgba(251,113,133,${pt.life / 28})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
        ctx.fill();
        if (pt.life <= 0) bursts.splice(i, 1);
      }

      if (!reduced) raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div style={{ background: '#141B29', color: '#F8FAFC', fontFamily: "'Outfit', system-ui, sans-serif", minHeight: '100vh', padding: '1.5rem' }}>
      <style>{`* { box-sizing: border-box; } body { margin: 0; background: #141B29; } .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }`}</style>
      <header style={{ maxWidth: 960, margin: '0 auto 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <span className="mono" style={{ fontSize: 11, color: '#FDE68A', letterSpacing: '0.14em' }}>ORBITAL DRIFT · GRAVITY SIMULATION</span>
          <h1 style={{ margin: '4px 0 0', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}>Slingshot Beacon</h1>
        </div>
        <div className="mono" style={{ display: 'flex', gap: 16, fontSize: 14 }}>
          <span>SCORE: <strong style={{ color: '#FDE68A' }}>{score}</strong></span>
          <span>PROBES: {launches}</span>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', display: 'grid', gap: 16 }}>
        <canvas ref={canvasRef} width={900} height={500} style={{ width: '100%', height: 'auto', borderRadius: 16, border: '1px solid rgba(253,230,138,0.2)' }} aria-label="Orbital gravity simulation canvas" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', background: '#1C2538', padding: '1rem 1.25rem', borderRadius: 14 }}>
          <label className="mono" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            ANGLE {angleDeg}°
            <input type="range" min={-70} max={20} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} style={{ accentColor: '#FDE68A' }} />
          </label>
          <label className="mono" style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            IMPULSE {power.toFixed(1)}
            <input type="range" min={3.2} max={7.8} step={0.2} value={power} onChange={(e) => setPower(Number(e.target.value))} style={{ accentColor: '#FB7185' }} />
          </label>
          <button
            type="button"
            onClick={() => launchFnRef.current()}
            style={{ minHeight: 44, padding: '0.65rem 1.5rem', borderRadius: 999, border: 'none', background: '#FDE68A', color: '#141B29', fontWeight: 700, cursor: 'pointer' }}
          >
            Launch Probe (Space)
          </button>
        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

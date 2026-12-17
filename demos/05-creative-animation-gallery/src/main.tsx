import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { KineticSplitReveal } from '../../src/KineticSplitReveal';
import { ApertureDialStage } from '../../src/ApertureDialStage';
import { AttractorParticleField } from '../../src/AttractorParticleField';
import { PhysicsPendulumPlayground } from '../../src/PhysicsPendulumPlayground';
import { BotanicalContourLoader } from '../../src/BotanicalContourLoader';
import { MagneticButton } from '../../src/MagneticButton';

const CATEGORIES = ['all', 'typography', 'physics', 'particles', 'svg'] as const;

function App() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('all');
  const [ticks, setTicks] = useState(0);

  const show = (c: (typeof CATEGORIES)[number]) => cat === 'all' || cat === c;

  return (
    <div style={{ background: '#EFECE6', color: '#111111', fontFamily: "'Space Grotesk', system-ui, sans-serif", minHeight: '100vh' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #EFECE6; color: #111111; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .grid-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem; }
        .card { background: #FAF8F4; border: 1px solid rgba(17,17,17,0.12); border-radius: 18px; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem; }
      `}</style>

      <header style={{ borderBottom: '1px solid rgba(17,17,17,0.12)', padding: '1.25rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <span className="mono" style={{ fontSize: 12, letterSpacing: '0.12em' }}>ANTIGRAVITY CREATIVE LIBRARY · MIT ARCHIVE</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              style={{
                minHeight: 40,
                padding: '0.45rem 1rem',
                borderRadius: 999,
                border: '1px solid rgba(17,17,17,0.2)',
                background: cat === c ? '#D94E28' : 'transparent',
                color: cat === c ? '#FFFFFF' : '#111111',
                cursor: 'pointer',
                textTransform: 'uppercase',
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <main style={{ maxWidth: 1320, margin: '0 auto', padding: '3rem 1.5rem' }}>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4.2rem)', lineHeight: 1.0, letterSpacing: '-0.03em', margin: '0 0 0.75rem' }}>
          <KineticSplitReveal lines={['Original Interactive Modules']} />
        </h1>
        <p style={{ color: '#4B4842', maxWidth: '58ch', marginBottom: '2.5rem' }}>
          Every component below is original MIT-licensed source verified with reduced-motion support, zero horizontal overflow, and live interactive state.
        </p>

        <div className="grid-gallery">
          {show('typography') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#D94E28' }}>01 · KINETIC TYPOGRAPHY</span>
              <h2 style={{ margin: 0, fontSize: 24 }}>
                <KineticSplitReveal key={ticks} lines={['Precision Editorial', 'Mask Choreography']} />
              </h2>
              <MagneticButton label="Replay Entrance" accentHex="#D94E28" onClick={() => setTicks((t) => t + 1)} />
            </article>
          )}

          {show('svg') && (
            <article className="card" style={{ alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: 11, color: '#D94E28', alignSelf: 'flex-start' }}>02 · SVG RADIAL &amp; STROKE</span>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                <ApertureDialStage value={68} label="68%" />
                <BotanicalContourLoader size={110} label="Vector Emblem" />
              </div>
            </article>
          )}

          {show('particles') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#D94E28' }}>03 · CANVAS PARTICLE FIELD</span>
              <AttractorParticleField width={460} height={260} />
            </article>
          )}

          {show('physics') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#D94E28' }}>04 · MATTER.JS RIGID PHYSICS</span>
              <PhysicsPendulumPlayground width={460} height={260} />
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

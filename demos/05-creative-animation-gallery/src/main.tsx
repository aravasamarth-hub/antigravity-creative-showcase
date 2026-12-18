import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { KineticSplitReveal } from '../../src/KineticSplitReveal';
import { ApertureDialStage } from '../../src/ApertureDialStage';
import { AttractorParticleField } from '../../src/AttractorParticleField';
import { PhysicsPendulumPlayground } from '../../src/PhysicsPendulumPlayground';
import { BotanicalContourLoader } from '../../src/BotanicalContourLoader';
import { MagneticButton } from '../../src/MagneticButton';
import { ScrollParallaxStage } from '../../src/ScrollParallaxStage';
import { CurtainPageTransition } from '../../src/CurtainPageTransition';
import { GenerativeNoiseField } from '../../src/GenerativeNoiseField';
import { KineticRigCompanion } from '../../src/KineticRigCompanion';
import { WaterCausticShaderPlane } from '../../src/WaterCausticShaderPlane';
import { SpringDockToolbar } from '../../src/SpringDockToolbar';
import { generateStandaloneExport, PlaygroundConfig } from '../../src/exportTemplates';

const CATEGORIES = ['all', 'typography', 'physics', 'particles', 'svg', 'shaders', 'transitions'] as const;

const PRESETS: Record<string, Partial<PlaygroundConfig>> = {
  'Daylight Travertine': { baseColor: '#d8c3b3', accentColor: '#9a3412', speed: 1.0, density: 32, durationMs: 520 },
  'Forest Botanical': { baseColor: '#e7efe8', accentColor: '#0f5c4d', speed: 1.3, density: 44, durationMs: 440 },
  'Precision Charcoal': { baseColor: '#1f2328', accentColor: '#f59e0b', speed: 1.6, density: 28, durationMs: 380 },
};

function App() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('all');
  const [ticks, setTicks] = useState(0);
  const [copied, setCopied] = useState(false);

  const [cfg, setCfg] = useState<PlaygroundConfig>({
    componentId: 'flow-field',
    accentColor: '#9a3412',
    baseColor: '#f3ede3',
    durationMs: 520,
    speed: 1.2,
    density: 34,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    paused: false,
  });

  const show = (c: (typeof CATEGORIES)[number]) => cat === 'all' || cat === c;
  const exported = useMemo(() => generateStandaloneExport(cfg), [cfg]);

  const applyPreset = (name: string) => {
    const p = PRESETS[name];
    if (p) setCfg(prev => ({ ...prev, ...p }));
  };

  const resetPlayground = () => {
    setCfg({
      componentId: 'flow-field',
      accentColor: '#9a3412',
      baseColor: '#f3ede3',
      durationMs: 520,
      speed: 1.2,
      density: 34,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      paused: false,
    });
  };

  const downloadExport = () => {
    const blob = new Blob([exported.code], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = exported.filename;
    a.click();
  };

  return (
    <div style={{ background: '#EFECE6', color: '#111111', fontFamily: "'Space Grotesk', system-ui, sans-serif", minHeight: '100vh' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #EFECE6; color: #111111; overflow-x: hidden; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .grid-gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.25rem; }
        .card { background: #FAF8F4; border: 1px solid rgba(17,17,17,0.12); border-radius: 16px; padding: 1.35rem; display: flex; flex-direction: column; gap: 0.9rem; }
        .ctrl { display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
        pre { margin: 0; padding: 12px; background: #16181d; color: #e6edf3; border-radius: 10px; font-size: 11px; overflow-x: auto; max-height: 220px; }
      `}</style>

      <header style={{ borderBottom: '1px solid rgba(17,17,17,0.12)', padding: '1rem 1.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <span className="mono" style={{ fontSize: 12, letterSpacing: '0.1em' }}>ANTIGRAVITY CREATIVE PLAYGROUND · 15 MIT WEB + 1 GPL-3.0 BLENDER</span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              style={{
                minHeight: 36, padding: '0.35rem 0.9rem', borderRadius: 999,
                border: '1px solid rgba(17,17,17,0.2)',
                background: cat === c ? '#0f5c4d' : 'transparent',
                color: cat === c ? '#FFFFFF' : '#111111',
                cursor: 'pointer', textTransform: 'uppercase', fontSize: 11, fontWeight: 600,
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </header>

      <main style={{ maxWidth: 1320, margin: '0 auto', padding: '2rem 1.25rem' }}>
        <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.8rem)', lineHeight: 1.02, letterSpacing: '-0.03em', margin: '0 0 0.65rem' }}>
          <KineticSplitReveal lines={['Interactive Animation Studio']} />
        </h1>
        <p style={{ color: '#4B4842', maxWidth: '64ch', marginBottom: '1.75rem' }}>
          Customize timing, easing, density, speed, and color tokens live below, then export self-contained MIT-licensed React + TypeScript code.
        </p>

        {/* Interactive Visual Editor & Source Exporter */}
        <section aria-label="Visual Animation Playground" className="card" style={{ marginBottom: '2rem', border: '1px solid rgba(15,92,77,0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: 12, color: '#0f5c4d', fontWeight: 700 }}>LIVE PARAMETER EDITOR &amp; TSX EXPORTER</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {Object.keys(PRESETS).map(p => (
                <button key={p} type="button" onClick={() => applyPreset(p)} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 12 }}>
                  {p}
                </button>
              ))}
              <button type="button" onClick={resetPlayground} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 12 }}>
                Reset
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(110px, 1fr))', gap: 10 }}>
              <label className="ctrl">Component
                <select value={cfg.componentId} onChange={e => setCfg(c => ({ ...c, componentId: e.target.value }))}>
                  <option value="flow-field">Harmonic Flow Field</option>
                  <option value="caustic-shader">Water Caustic GLSL</option>
                  <option value="curtain">Curtain Transition</option>
                  <option value="rig">SVG Character Rig</option>
                </select>
              </label>
              <label className="ctrl">Speed ({cfg.speed.toFixed(1)}x)
                <input type="range" min="0.2" max="3.0" step="0.1" value={cfg.speed} onChange={e => setCfg(c => ({ ...c, speed: parseFloat(e.target.value) }))} />
              </label>
              <label className="ctrl">Density ({cfg.density})
                <input type="range" min="12" max="64" step="2" value={cfg.density} onChange={e => setCfg(c => ({ ...c, density: parseInt(e.target.value, 10) }))} />
              </label>
              <label className="ctrl">Duration ({cfg.durationMs}ms)
                <input type="range" min="180" max="1200" step="20" value={cfg.durationMs} onChange={e => setCfg(c => ({ ...c, durationMs: parseInt(e.target.value, 10) }))} />
              </label>
              <label className="ctrl">Base Color
                <input type="color" value={cfg.baseColor} onChange={e => setCfg(c => ({ ...c, baseColor: e.target.value }))} />
              </label>
              <label className="ctrl">Accent Color
                <input type="color" value={cfg.accentColor} onChange={e => setCfg(c => ({ ...c, accentColor: e.target.value }))} />
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
                <input type="checkbox" checked={cfg.paused} onChange={e => setCfg(c => ({ ...c, paused: e.target.checked }))} /> Pause Motion
              </label>
            </div>

            <div>
              {cfg.componentId === 'flow-field' && (
                <GenerativeNoiseField bgColor={cfg.baseColor} accentColor={cfg.accentColor} density={cfg.density} speed={cfg.speed} paused={cfg.paused} />
              )}
              {cfg.componentId === 'caustic-shader' && (
                <WaterCausticShaderPlane baseColor={cfg.baseColor} highlightColor={cfg.accentColor} speed={cfg.speed} paused={cfg.paused} />
              )}
              {cfg.componentId === 'curtain' && (
                <CurtainPageTransition durationMs={cfg.durationMs} easing={cfg.easing} />
              )}
              {cfg.componentId === 'rig' && (
                <KineticRigCompanion accentColor={cfg.accentColor} speed={cfg.speed} />
              )}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="mono" style={{ fontSize: 11 }}>Export: <strong>{exported.filename}</strong> · Install: <code>{exported.installCmd}</code> · License: MIT</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" onClick={() => { navigator.clipboard?.writeText(exported.code); setCopied(true); setTimeout(() => setCopied(false), 1500); }} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #0f5c4d', background: '#0f5c4d', color: '#fff', cursor: 'pointer', fontSize: 12 }}>
                {copied ? 'Copied!' : 'Copy TSX'}
              </button>
              <button type="button" onClick={downloadExport} style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #ccc', background: '#fff', cursor: 'pointer', fontSize: 12 }}>
                Download .tsx
              </button>
            </div>
          </div>
          <pre id="exported-code-preview">{exported.code}</pre>
        </section>

        <div className="grid-gallery">
          {show('typography') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#9a3412' }}>01 · KINETIC TYPOGRAPHY</span>
              <h2 style={{ margin: 0, fontSize: 22 }}><KineticSplitReveal key={ticks} lines={['Precision Editorial', 'Mask Choreography']} /></h2>
              <MagneticButton label="Replay Entrance" accentHex="#9a3412" onClick={() => setTicks(t => t + 1)} />
            </article>
          )}
          {show('svg') && (
            <article className="card" style={{ alignItems: 'center' }}>
              <span className="mono" style={{ fontSize: 11, color: '#9a3412', alignSelf: 'flex-start' }}>02 · SVG RADIAL, STROKE &amp; RIG</span>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
                <ApertureDialStage value={72} label="72%" />
                <BotanicalContourLoader size={96} label="Emblem" />
              </div>
              <SpringDockToolbar accentColor={cfg.accentColor} />
            </article>
          )}
          {show('particles') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#9a3412' }}>03 · CANVAS PARTICLE FIELD</span>
              <AttractorParticleField width={440} height={240} />
            </article>
          )}
          {show('physics') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#9a3412' }}>04 · MATTER.JS RIGID PHYSICS</span>
              <PhysicsPendulumPlayground width={440} height={240} />
            </article>
          )}
          {show('shaders') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#9a3412' }}>05 · WATER CAUSTIC SHADER</span>
              <WaterCausticShaderPlane baseColor="#d8c3b3" highlightColor="#fff4ea" speed={1.1} />
            </article>
          )}
          {show('transitions') && (
            <article className="card">
              <span className="mono" style={{ fontSize: 11, color: '#9a3412' }}>06 · SCROLL PARALLAX CHAPTER</span>
              <ScrollParallaxStage />
            </article>
          )}
        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

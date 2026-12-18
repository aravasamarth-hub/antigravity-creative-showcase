import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import Lenis from 'lenis';
import { HdrOpticViewer } from '../../src/HdrOpticViewer';
import { KineticSplitReveal } from '../../src/KineticSplitReveal';
import { ApertureDialStage } from '../../src/ApertureDialStage';
import { ScrollParallaxStage } from '../../src/ScrollParallaxStage';
import { MagneticButton } from '../../src/MagneticButton';
import { CourtyardWaterCanvas } from './CourtyardWaterCanvas';

const CHAMBERS = [
  { id: 'c1', label: '52mm Nocturne Element', spec: '8 Elements · Brass Helical · Anodized 6061 Aluminum', exposure: 1.15, dial: 78 },
  { id: 'c2', label: 'Travertine Colonnade', spec: 'Daylight Bounce · AgX Tone Curve · Caustic Plane', exposure: 1.35, dial: 92 },
  { id: 'c3', label: 'Acoustic Baffle Study', spec: 'CNC Micro-Grooves · 320-Grit Bead Blast · F/1.4', exposure: 0.95, dial: 64 },
];

function App() {
  const [entered, setEntered] = useState(false);
  const [chamberIdx, setChamberIdx] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [commissionSubmitted, setCommissionSubmitted] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = setTimeout(() => setEntered(true), reduced ? 40 : 650);

    let lenis: Lenis | null = null;
    let raf = 0;
    if (!reduced) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      const loop = (t: number) => {
        lenis?.raf(t);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.round((window.scrollY / max) * 100));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, []);

  const active = CHAMBERS[chamberIdx];

  return (
    <div style={{ background: '#EFE9DF', color: '#1B1917', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", minHeight: '100vh' }}>
      <style>{`
        * { box-sizing: border-box; }
        html, body { margin: 0; background: #EFE9DF; color: #1B1917; overflow-x: hidden; scroll-behavior: smooth; }
        .serif { font-family: 'Instrument Serif', Georgia, serif; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .curtain {
          position: fixed; inset: 0; z-index: 60; background: #E5DDD0;
          display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 10px;
          transition: opacity 650ms cubic-bezier(0.22, 1, 0.36, 1), visibility 650ms;
        }
        .curtain.done { opacity: 0; visibility: hidden; pointer-events: none; }
        .hero {
          position: relative; min-height: 100vh; display: flex; flex-direction: column; justify-content: space-between;
          padding: 1.5rem 2.2rem 2.2rem; overflow: hidden;
          background: radial-gradient(circle at 68% 28%, rgba(255,244,230,0.9), rgba(232,223,210,0.85));
        }
        .hero-bg {
          position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0.72;
          filter: contrast(1.03) saturate(1.04); pointer-events: none;
        }
        .glass-pill {
          background: rgba(250, 247, 242, 0.86); border: 1px solid rgba(27,25,23,0.14);
          border-radius: 999px; backdrop-filter: blur(8px);
        }
        .section { max-width: 1320px; margin: 0 auto; padding: 5.5rem 2rem; }
        .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 2.5rem; align-items: center; }
        @media (max-width: 640px) {
          .hero { padding: 1.1rem; min-height: 84vh; }
          .section { padding: 3.2rem 1.1rem; }
        }
      `}</style>

      {/* Intentional Curtain Loader */}
      <div className={`curtain ${entered ? 'done' : ''}`} aria-hidden={entered}>
        <span className="mono" style={{ fontSize: 11, letterSpacing: '0.2em', color: '#78716C' }}>SOLSTICE ATELIER</span>
        <div style={{ width: 140, height: 2, background: 'rgba(27,25,23,0.14)', overflow: 'hidden', borderRadius: 2 }}>
          <div style={{ width: entered ? '100%' : '45%', height: '100%', background: '#A1421D', transition: 'width 400ms ease' }} />
        </div>
      </div>

      {/* Section 1 — Sunlit Architectural Courtyard Hero */}
      <section className="hero">
        <img src="./hero_archviz.png" alt="Sunlit limestone architectural colonnade with pearl sculpture" className="hero-bg" />
        <CourtyardWaterCanvas />

        <header style={{ position: 'relative', zIndex: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div className="serif" style={{ fontSize: 'clamp(19px, 3vw, 26px)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>solstice atelier®</div>
          <nav aria-label="Primary navigation" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <a href="#optics" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>Optics</a>
            <a href="#materials" style={{ color: 'inherit', textDecoration: 'none', fontSize: 13, fontWeight: 500 }}>Architecture</a>
            <button
              type="button"
              onClick={() => setMenuOpen(o => !o)}
              className="glass-pill mono"
              style={{ padding: '7px 14px', fontSize: 11, cursor: 'pointer', color: '#1B1917' }}
            >
              {menuOpen ? 'CLOSE' : 'INDEX'}
            </button>
          </nav>
        </header>

        {menuOpen && (
          <div className="glass-pill" style={{ position: 'relative', zIndex: 6, alignSelf: 'flex-end', padding: '10px 18px', borderRadius: 14, marginTop: 8 }}>
            <span className="mono" style={{ fontSize: 11 }}>SCROLL {scrollPct}% · CHAPTER: {active.label}</span>
          </div>
        )}

        <div style={{ position: 'relative', zIndex: 5, maxWidth: 820, margin: 'auto 0', textAlign: 'left' }}>
          <div className="mono" style={{ fontSize: 11, letterSpacing: '0.18em', color: '#7C2D12', marginBottom: 14 }}>
            OPTICAL &amp; ACOUSTIC ARCHITECTURE · DAYLIGHT SERIES
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(3rem, 7vw, 6.2rem)', lineHeight: 0.94, letterSpacing: '-0.03em', fontWeight: 500 }}>
            <span className="serif" style={{ fontStyle: 'italic', fontWeight: 400, display: 'block' }}>Shaping silence</span>
            <KineticSplitReveal lines={['in sculpted light']} />
          </h1>
          <p style={{ maxWidth: '48ch', fontSize: 17, lineHeight: 1.55, color: '#3F3A34', margin: '1.25rem 0 1.8rem' }}>
            Bespoke optical assemblies, CNC-turned brass barrels, and architectural stone studies calibrated under natural sky illumination.
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <a href="#optics" style={{ textDecoration: 'none' }}>
              <MagneticButton label="Inspect 52mm Optic →" accentHex="#A1421D" />
            </a>
            <span className="glass-pill mono" style={{ padding: '10px 16px', fontSize: 11 }}>BLENDER AgX + WEBGL IBL</span>
          </div>
        </div>

        <footer style={{ position: 'relative', zIndex: 5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#44403C' }}>
          <span className="mono">PROGRESS {String(scrollPct).padStart(2, '0')}%</span>
          <span className="mono">SOLSTICE EDITION · ©2026</span>
        </footer>
      </section>

      {/* Section 2 — Interactive 3D Optic Inspection + Chamber Switcher */}
      <section id="optics" className="section">
        <div className="split">
          <div>
            <span className="mono" style={{ fontSize: 11, letterSpacing: '0.16em', color: '#A1421D' }}>01 · PRECISION OPTICS STAGE</span>
            <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)', margin: '0.5rem 0 1rem', letterSpacing: '-0.025em', lineHeight: 1.05 }}>
              Real-Time Studio IBL &amp; Blender GLB
            </h2>
            <p style={{ color: '#4B453E', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Move your pointer over the chamber to rotate the anodized optical barrel exported from Blender 5.3.1, lit dynamically with a PMREM studio environment.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {CHAMBERS.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChamberIdx(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '12px 16px',
                    borderRadius: 12,
                    border: idx === chamberIdx ? '1.5px solid #A1421D' : '1px solid rgba(27,25,23,0.14)',
                    background: idx === chamberIdx ? '#FAF6EE' : 'transparent',
                    cursor: 'pointer',
                    color: 'inherit',
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{ch.label}</div>
                  <div className="mono" style={{ fontSize: 11, color: '#6B645B', marginTop: 3 }}>{ch.spec}</div>
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: '#FAF6EE', borderRadius: 20, padding: 16, border: '1px solid rgba(27,25,23,0.12)' }}>
            <HdrOpticViewer glbUrl="./photoreal_lens.glb" height={420} exposure={active.exposure} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, fontSize: 12 }}>
              <span className="mono">ACTIVE: {active.label.toUpperCase()}</span>
              <span className="mono">EXPOSURE {active.exposure.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 — Photoreal Render Study + Scroll Parallax */}
      <section id="materials" className="section" style={{ borderTop: '1px solid rgba(27,25,23,0.1)' }}>
        <div className="split">
          <div style={{ borderRadius: 18, overflow: 'hidden', border: '1px solid rgba(27,25,23,0.12)' }}>
            <img src="./hero_render.png" alt="Cycles OPTIX anodized lens render on oak plinth" style={{ width: '100%', display: 'block', height: 'auto' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <ScrollParallaxStage
              title="Anodized Grain &amp; French Oak"
              subtitle="Cycles OPTIX micro-grain shaders paired with CC0 oak veneer PBR roughness maps eliminate sterile plastic reflections."
              accentColor="#A1421D"
              bgColor="#FAF6EE"
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', padding: 18, background: '#FAF6EE', borderRadius: 16, border: '1px solid rgba(27,25,23,0.12)' }}>
              <ApertureDialStage value={active.dial} label={`T/${(active.dial / 40).toFixed(1)}`} />
              <div>
                <div className="mono" style={{ fontSize: 11, color: '#A1421D' }}>OPTICAL TRANSMISSION CALIBRATION</div>
                <div style={{ fontWeight: 600, fontSize: 18, marginTop: 4 }}>{active.dial}% Luminous Clarity</div>
                <div style={{ fontSize: 13, color: '#575047', marginTop: 4 }}>Synchronized SVG radial dial reacting smoothly to chamber selection.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — Atelier Commission Footer */}
      <section className="section" style={{ borderTop: '1px solid rgba(27,25,23,0.1)', paddingBottom: '4rem' }}>
        <div style={{ background: '#1F1D1A', color: '#F5EFE6', borderRadius: 22, padding: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <span className="mono" style={{ fontSize: 11, color: '#E07A5F' }}>PRIVATE ATELIER CONSULTATION</span>
            <h2 className="serif" style={{ fontSize: 'clamp(1.9rem, 3.5vw, 3rem)', margin: '0.4rem 0', fontWeight: 400 }}>
              Bespoke Spatial &amp; Optical Engineering
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <MagneticButton
              label={commissionSubmitted ? 'Dossier Requested ✓' : 'Request Technical Dossier'}
              accentHex="#E07A5F"
              onClick={() => setCommissionSubmitted(true)}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

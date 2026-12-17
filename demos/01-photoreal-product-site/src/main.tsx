import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { KineticSplitReveal } from '../../src/KineticSplitReveal';
import { HdrOpticViewer } from '../../src/HdrOpticViewer';
import { ApertureDialStage } from '../../src/ApertureDialStage';

function App() {
  const [scrollP, setScrollP] = useState(0);
  const [aperture, setAperture] = useState(72);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollP(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{ background: '#F5F1E8', color: '#191816', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", minHeight: '100vh' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #F5F1E8; color: #191816; }
        .serif { font-family: 'Instrument Serif', Georgia, serif; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .hero-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 3rem; align-items: center; max-width: 1320px; margin: 0 auto; padding: 4.5rem 2rem; }
        @media (max-width: 900px) { .hero-grid { grid-template-columns: 1fr; padding: 2.5rem 1.25rem; } }
      `}</style>

      <header style={{ borderBottom: '1px solid rgba(25,24,22,0.12)', padding: '1.1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mono" style={{ fontSize: 12, letterSpacing: '0.14em', textTransform: 'uppercase' }}>Aurelia Atelier · Optics</span>
        <nav style={{ display: 'flex', gap: '1.5rem', fontSize: 14 }}>
          <a href="#stage" style={{ color: 'inherit', textDecoration: 'none' }}>3D Optic</a>
          <a href="#render" style={{ color: 'inherit', textDecoration: 'none' }}>Cycles Study</a>
          <a href="#specs" style={{ color: 'inherit', textDecoration: 'none' }}>Calibration</a>
        </nav>
      </header>

      <main>
        <section id="stage" className="hero-grid">
          <div>
            <p className="mono" style={{ fontSize: 12, letterSpacing: '0.12em', color: '#8A5A28', marginBottom: 14 }}>
              SERIES IV · MACHINED BRASS &amp; SAPPHIRE
            </p>
            <h1 className="serif" style={{ fontSize: 'clamp(2.8rem, 6vw, 5.25rem)', lineHeight: 0.96, fontWeight: 400, margin: '0 0 1.5rem 0', letterSpacing: '-0.02em' }}>
              <KineticSplitReveal lines={['Precision light,', 'machined to', 'a warm stillness.']} />
            </h1>
            <p style={{ fontSize: '1.05rem', lineHeight: 1.65, color: '#4B4740', maxWidth: '48ch', marginBottom: '2rem' }}>
              An anodized graphite barrel with 56 CNC knurled ribs, solid brass index collar, and multi-element sapphire optics calibrated for tactile cinema framing.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
              <a href="#specs" style={{ background: '#191816', color: '#F5F1E8', padding: '0.9rem 1.8rem', borderRadius: 999, textDecoration: 'none', fontWeight: 600, fontSize: 14 }}>
                Explore Optical Specs
              </a>
              <span className="mono" style={{ fontSize: 12, color: '#6E675E' }}>SCROLL ROTATION {Math.round(scrollP * 100)}%</span>
            </div>
          </div>

          <div style={{ height: 'min(72vh, 560px)', borderRadius: 24, background: 'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #E7DFD0 100%)', border: '1px solid rgba(25,24,22,0.1)', overflow: 'hidden', position: 'relative' }}>
            <HdrOpticViewer glbUrl="./photoreal_lens.glb" scrollProgress={scrollP} exposure={1.12} />
            <span className="mono" style={{ position: 'absolute', bottom: 14, left: 18, fontSize: 11, color: '#5C554C' }}>
              INTERACTIVE WEBGL · ACES FILMIC + STUDIO PMREM
            </span>
          </div>
        </section>

        <section id="render" style={{ background: '#ECE6DA', padding: '5rem 2rem', borderTop: '1px solid rgba(25,24,22,0.08)', borderBottom: '1px solid rgba(25,24,22,0.08)' }}>
          <div className="hero-grid" style={{ padding: 0 }}>
            <img
              src="./hero_render.png"
              alt="Blender Cycles OPTIX photorealistic render of the 50mm brass and graphite cinema lens on oak plinth"
              style={{ width: '100%', height: 'auto', borderRadius: 18, boxShadow: '0 24px 60px rgba(25,24,22,0.14)' }}
            />
            <div>
              <p className="mono" style={{ fontSize: 12, letterSpacing: '0.12em', color: '#8A5A28' }}>RAYTRACED CYCLES OPTIX · AGX</p>
              <h2 className="serif" style={{ fontSize: 'clamp(2.1rem, 4vw, 3.4rem)', fontWeight: 400, margin: '0.5rem 0 1rem' }}>
                Natural studio reflections, zero dark void.
              </h2>
              <p style={{ lineHeight: 1.65, color: '#4B4740', maxWidth: '46ch' }}>
                Rendered in Blender 5.3.1 using CC0 Poly Haven HDRI environment lighting, oak veneer and architectural concrete PBR maps, and shallow 52mm depth-of-field.
              </p>
            </div>
          </div>
        </section>

        <section id="specs" style={{ maxWidth: 1320, margin: '0 auto', padding: '5rem 2rem', display: 'flex', flexWrap: 'wrap', gap: '3rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 className="serif" style={{ fontSize: 'clamp(2rem, 3.8vw, 3rem)', fontWeight: 400, margin: '0 0 0.75rem' }}>
              Stepless T-Stop Calibration
            </h2>
            <p style={{ color: '#4B4740', maxWidth: '44ch', lineHeight: 1.6, marginBottom: '1.5rem' }}>
              Adjust the optical iris opening to inspect the mechanical radial tick response.
            </p>
            <label className="mono" style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13 }}>
              IRIS OPENING
              <input type="range" min={15} max={100} value={aperture} onChange={(e) => setAperture(Number(e.target.value))} style={{ accentColor: '#8A5A28', minHeight: 44 }} />
              <span>{aperture}%</span>
            </label>
          </div>
          <ApertureDialStage value={aperture} label={`f/${(1.2 + (100 - aperture) * 0.08).toFixed(1)}`} />
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

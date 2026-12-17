import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { DispersionFluidCanvas } from '../../src/DispersionFluidCanvas';

function App() {
  const [scrollP, setScrollP] = useState(0);
  const [gpuCaps, setGpuCaps] = useState({ webgpu: false, webgl2: false });

  useEffect(() => {
    const c = document.createElement('canvas');
    const webgl2 = !!c.getContext('webgl2');
    const webgpu = 'gpu' in navigator;
    setGpuCaps({ webgpu, webgl2 });
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      setScrollP(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{ background: '#0B0F17', color: '#F1F5F9', fontFamily: "'Syne', system-ui, sans-serif", minHeight: '200vh' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #0B0F17; color: #F1F5F9; }
        .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
      `}</style>

      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <DispersionFluidCanvas scrollProgress={scrollP} />
      </div>

      <header style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem 2rem' }}>
        <span className="mono" style={{ fontSize: 12, letterSpacing: '0.16em', color: '#E2E8F0' }}>HYDRO-FIELD · GLSL LAB</span>
        <span className="mono" style={{ fontSize: 11, padding: '0.4rem 0.75rem', borderRadius: 999, background: 'rgba(11,15,23,0.65)', border: '1px solid rgba(241,245,249,0.18)' }}>
          WEBGL2: {gpuCaps.webgl2 ? 'ACTIVE' : 'OFF'} · WEBGPU: {gpuCaps.webgpu ? 'DETECTED' : 'FALLBACK'}
        </span>
      </header>

      <main style={{ position: 'relative', zIndex: 2 }}>
        <section style={{ minHeight: '92vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '3rem 2rem', maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ maxWidth: 740, background: 'rgba(11, 15, 23, 0.42)', padding: '2.25rem', borderRadius: 24, backdropFilter: 'blur(8px)', border: '1px solid rgba(241,245,249,0.14)' }}>
            <p className="mono" style={{ fontSize: 12, letterSpacing: '0.14em', color: '#38BDF8', margin: '0 0 12px' }}>
              EXPERIMENTAL SHADER STUDY · 5-OCTAVE FBM CAUSTICS
            </p>
            <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.9rem)', lineHeight: 0.96, margin: '0 0 1.25rem', letterSpacing: '-0.03em' }}>
              Liquid light shaped by pointer inertia.
            </h1>
            <p className="mono" style={{ fontSize: 14, lineHeight: 1.7, color: '#CBD5E1', margin: 0 }}>
              Move across the surface to perturb domain-warped fractional Brownian motion; scroll to shift spectral refraction phase ({Math.round(scrollP * 100)}%).
            </p>
          </div>
        </section>

        <section style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', padding: '3rem 2rem', maxWidth: 1160, margin: '0 auto' }}>
          <div style={{ maxWidth: 640, marginLeft: 'auto', background: 'rgba(11, 15, 23, 0.56)', padding: '2rem', borderRadius: 20, border: '1px solid rgba(241,245,249,0.16)' }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', margin: '0 0 1rem' }}>Graceful Hardware Scaling</h2>
            <p className="mono" style={{ fontSize: 13, lineHeight: 1.7, color: '#CBD5E1', margin: 0 }}>
              Single fullscreen orthographic shader pass with DPR capped at 1.75x and automatic reduced-motion static lock. Zero blocking geometry uploads.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

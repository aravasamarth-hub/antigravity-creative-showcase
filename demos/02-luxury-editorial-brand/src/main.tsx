import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import Lenis from 'lenis';
import { KineticSplitReveal } from '../../src/KineticSplitReveal';
import { BotanicalContourLoader } from '../../src/BotanicalContourLoader';

const CHAPTERS = [
  { id: 'linen', season: 'CHAPTER I', title: 'Sun-Bleached Belgian Flax', note: 'Woven at 240 GSM in coastal Flanders using unbleached rainwater-retted yarn.' },
  { id: 'mineral', season: 'CHAPTER II', title: 'Limestone & Terracotta Dye', note: 'Pigmented with crushed mineral oxides for warm matte luminance in daylight.' },
  { id: 'craft', season: 'CHAPTER III', title: 'Architectural Drape & Seams', note: 'Double-felled French seams engineered for serene residential and gallery spaces.' },
];

function App() {
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const switchChapter = (idx: number) => {
    if ('startViewTransition' in document && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      (document as unknown as { startViewTransition: (cb: () => void) => void }).startViewTransition(() => setActiveChapter(idx));
    } else {
      setActiveChapter(idx);
    }
  };

  return (
    <div style={{ background: '#FAF7F0', color: '#182019', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #FAF7F0; color: #182019; }
        .fraunces { font-family: 'Fraunces', Georgia, serif; }
        .col-split { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 3.5rem; max-width: 1280px; margin: 0 auto; padding: 5rem 2rem; align-items: end; }
        @media (max-width: 860px) { .col-split { grid-template-columns: 1fr; padding: 3rem 1.25rem; gap: 2rem; } }
      `}</style>

      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.35rem 2.25rem', borderBottom: '1px solid rgba(24,32,25,0.1)' }}>
        <span className="fraunces" style={{ fontSize: 22, letterSpacing: '-0.02em' }}>Maison Solène</span>
        <nav style={{ display: 'flex', gap: '1.5rem', fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          <a href="#atelier" style={{ color: 'inherit', textDecoration: 'none' }}>Atelier</a>
          <a href="#materials" style={{ color: 'inherit', textDecoration: 'none' }}>Materials</a>
        </nav>
      </header>

      <main>
        <section id="atelier" className="col-split">
          <div>
            <p style={{ fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#5B6D49', marginBottom: 16 }}>
              ARCHITECTURAL TEXTILES · PROVENANCE EDITION
            </p>
            <h1 className="fraunces" style={{ fontSize: 'clamp(3rem, 7vw, 5.8rem)', fontWeight: 300, lineHeight: 0.94, letterSpacing: '-0.03em', margin: '0 0 2rem' }}>
              <KineticSplitReveal lines={['Quiet', 'architecture', 'in living linen.']} />
            </h1>
            <p style={{ maxWidth: '46ch', lineHeight: 1.7, color: '#475148', fontSize: '1.05rem', marginBottom: '2rem' }}>
              Tactile luxury sculpted by morning light, generous negative space, and enduring botanical pigments—zero neon excess.
            </p>
            <a href="#materials" style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44, padding: '0 1.75rem', borderRadius: 999, background: '#182019', color: '#FAF7F0', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
              Examine Archive
            </a>
          </div>

          <div style={{ background: 'linear-gradient(155deg, #EADFD0 0%, #D9E0D2 62%, #C4CEBE 100%)', borderRadius: 28, padding: '3rem 2rem', minHeight: 420, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', border: '1px solid rgba(24,32,25,0.08)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', opacity: 0.72 }}>
              <span>COURTYARD STUDY</span>
              <span>DAYLIGHT 5600K</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', padding: '2rem 0' }}>
              <BotanicalContourLoader size={156} label="Sunlit Botanical Seal" />
            </div>
            <p className="fraunces" style={{ fontStyle: 'italic', fontSize: '1.35rem', margin: 0, textAlign: 'center' }}>
              &ldquo;Crafted for rooms that breathe.&rdquo;
            </p>
          </div>
        </section>

        <section id="materials" style={{ borderTop: '1px solid rgba(24,32,25,0.1)', maxWidth: 1280, margin: '0 auto', padding: '4.5rem 2rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: '2.5rem' }}>
            {CHAPTERS.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                onClick={() => switchChapter(idx)}
                style={{
                  minHeight: 44,
                  padding: '0.65rem 1.25rem',
                  borderRadius: 999,
                  border: '1px solid rgba(24,32,25,0.2)',
                  background: activeChapter === idx ? '#5B6D49' : 'transparent',
                  color: activeChapter === idx ? '#FAF7F0' : '#182019',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 500,
                }}
              >
                {c.season} · {c.title}
              </button>
            ))}
          </div>

          <div style={{ background: '#F2EDE1', borderRadius: 20, padding: '2.75rem', border: '1px solid rgba(24,32,25,0.08)' }}>
            <span style={{ fontSize: 12, letterSpacing: '0.14em', color: '#5B6D49' }}>{CHAPTERS[activeChapter].season}</span>
            <h2 className="fraunces" style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 300, margin: '0.5rem 0 1rem' }}>
              {CHAPTERS[activeChapter].title}
            </h2>
            <p style={{ maxWidth: '58ch', lineHeight: 1.7, color: '#475148', margin: 0 }}>
              {CHAPTERS[activeChapter].note}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

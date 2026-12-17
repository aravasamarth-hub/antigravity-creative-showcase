import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';
import { MagneticButton } from '../../src/MagneticButton';
import { GenerativeRibbonChart } from '../../src/GenerativeRibbonChart';

const TABS = [
  { id: 'pipeline', label: 'Render Pipeline', values: [60, 58, 60, 59, 60, 60], labels: ['1440p', '768p', '390p', 'WebGL', 'Scroll', 'Reduced'] },
  { id: 'budgets', label: 'Payload Budgets (KB)', values: [18, 42, 145, 290, 64, 92], labels: ['CSS', 'Anime', 'Motion', 'Three', 'SVG', 'Fonts'] },
];

const ITEMS = [
  { id: 'A-01', title: 'HDR Studio PMREM Pipeline', medium: 'WebGL2', status: 'Verified', fps: '60 FPS' },
  { id: 'A-02', title: 'Scroll Horizon Lenis Track', medium: 'CSS/JS', status: 'Verified', fps: '60 FPS' },
  { id: 'A-03', title: 'AgX Cycles Lens Sequence', medium: 'Blender', status: 'OPTIX', fps: '48 spp' },
  { id: 'A-04', title: 'Matter.js Physics Cradle', medium: 'Canvas 2D', status: 'Verified', fps: '60 FPS' },
];

function App() {
  const [tab, setTab] = useState<'pipeline' | 'budgets'>('pipeline');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<(typeof ITEMS)[number] | null>(null);

  const current = TABS.find((t) => t.id === tab)!;
  const filtered = ITEMS.filter((it) => `${it.title} ${it.medium}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <MotionConfig reducedMotion="user">
      <div style={{ background: '#F4F5F7', color: '#0F172A', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", minHeight: '100vh' }}>
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; background: #F4F5F7; color: #0F172A; }
          .mono { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        `}</style>

        <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <SlidersHorizontal size={18} color="#0D9488" />
            <strong style={{ fontSize: 16 }}>Kinetix Studio Ledger</strong>
          </div>
          <MagneticButton label="Inspect Active Spec" accentHex="#0D9488" onClick={() => setSelected(ITEMS[0])} />
        </header>

        <main style={{ maxWidth: 1180, margin: '0 auto', padding: '2.5rem 1.5rem', display: 'grid', gap: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p className="mono" style={{ fontSize: 11, letterSpacing: '0.12em', color: '#0D9488', margin: '0 0 6px' }}>DAYLIGHT ARCHITECTURAL WORKSPACE</p>
              <h1 style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)', margin: 0, letterSpacing: '-0.02em' }}>Creative Engineering Telemetry</h1>
            </div>

            <div style={{ display: 'flex', background: '#E2E8F0', padding: 4, borderRadius: 999, gap: 4 }}>
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as 'pipeline' | 'budgets')}
                  style={{
                    position: 'relative',
                    border: 'none',
                    background: 'transparent',
                    padding: '0.55rem 1.1rem',
                    borderRadius: 999,
                    cursor: 'pointer',
                    fontWeight: 600,
                    fontSize: 13,
                    color: tab === t.id ? '#0F172A' : '#475569',
                    minHeight: 40,
                  }}
                >
                  {tab === t.id && (
                    <motion.span
                      layoutId="activeTabPill"
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      style={{ position: 'absolute', inset: 0, background: '#FFFFFF', borderRadius: 999, boxShadow: '0 1px 4px rgba(15,23,42,0.08)', zIndex: 0 }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <section style={{ background: '#FFFFFF', borderRadius: 18, padding: '1.5rem', border: '1px solid #E2E8F0' }}>
            <GenerativeRibbonChart values={current.values} labels={current.labels} accentHex="#0D9488" />
          </section>

          <section style={{ background: '#FFFFFF', borderRadius: 18, padding: '1.5rem', border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 18 }}>Active Modules</h2>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <span>Filter</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search medium..."
                  style={{ padding: '0.5rem 0.75rem', borderRadius: 10, border: '1px solid #CBD5E1', minHeight: 40 }}
                />
              </label>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {filtered.map((item) => (
                <motion.button
                  key={item.id}
                  layout
                  type="button"
                  onClick={() => setSelected(item)}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.9rem 1rem',
                    borderRadius: 12,
                    border: '1px solid #E2E8F0',
                    background: '#F8FAFC',
                    cursor: 'pointer',
                    textAlign: 'left',
                    width: '100%',
                    minHeight: 48,
                  }}
                >
                  <span>
                    <strong className="mono" style={{ marginRight: 10, color: '#0D9488' }}>{item.id}</strong>
                    {item.title}
                  </span>
                  <span className="mono" style={{ fontSize: 12, color: '#475569' }}>{item.medium} · {item.fps}</span>
                </motion.button>
              ))}
              {filtered.length === 0 && <p style={{ color: '#64748B', margin: '0.5rem 0' }}>No modules match &ldquo;{query}&rdquo;. Clear filter to restore all items.</p>}
            </div>
          </section>
        </main>

        <AnimatePresence>
          {selected && (
            <motion.aside
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ type: 'spring', stiffness: 260, damping: 26 }}
              style={{
                position: 'fixed',
                top: 16,
                right: 16,
                bottom: 16,
                width: 'min(360px, calc(100vw - 32px))',
                background: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: 20,
                padding: '1.5rem',
                boxShadow: '0 20px 50px rgba(15,23,42,0.16)',
                zIndex: 20,
              }}
              aria-label="Module inspector"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span className="mono" style={{ color: '#0D9488', fontSize: 12 }}>{selected.id}</span>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close inspector" style={{ border: 'none', background: '#F1F5F9', borderRadius: 999, width: 36, height: 36, cursor: 'pointer', display: 'grid', placeItems: 'center' }}>
                  <X size={16} />
                </button>
              </div>
              <h3 style={{ margin: '0 0 8px' }}>{selected.title}</h3>
              <p className="mono" style={{ fontSize: 13, color: '#475569' }}>Medium: {selected.medium}</p>
              <p className="mono" style={{ fontSize: 13, color: '#475569' }}>Status: {selected.status} ({selected.fps})</p>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);

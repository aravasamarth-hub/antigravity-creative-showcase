// SPDX-License-Identifier: MIT
import React from 'react';
import { motion } from 'motion/react';

export interface GenerativeRibbonChartProps {
  values: number[];
  labels: string[];
  accentHex?: string;
}

/**
 * Animated SVG telemetry & harmonic data visualization bars with tabular numerals.
 * License: MIT (Antigravity Creative Studio Original)
 */
export const GenerativeRibbonChart: React.FC<GenerativeRibbonChartProps> = ({
  values,
  labels,
  accentHex = '#0d9488',
}) => {
  const max = Math.max(...values, 1);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))`, gap: 10, alignItems: 'end', height: 150, padding: '12px 0' }}>
      {values.map((v, i) => {
        const hPct = Math.max(8, Math.round((v / max) * 100));
        return (
          <div key={labels[i] || i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 6 }}>
            <span style={{ fontSize: 11, fontFamily: 'monospace', fontVariantNumeric: 'tabular-nums', opacity: 0.75 }}>{v}</span>
            <motion.div
              initial={{ height: '8%' }}
              animate={{ height: `${hPct}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 24, delay: i * 0.04 }}
              style={{ width: '100%', maxWidth: 36, backgroundColor: accentHex, borderRadius: '6px 6px 2px 2px' }}
            />
            <span style={{ fontSize: 11, opacity: 0.65 }}>{labels[i]}</span>
          </div>
        );
      })}
    </div>
  );
};

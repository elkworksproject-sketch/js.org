import React from 'react';
import {interpolate} from 'remotion';

export type Line = {text: string; start: number; end: number; words: {w: string; s: number; e: number}[]};
type Chunk = {words: {w: string; s: number; e: number}[]; s: number; e: number};

export const buildChunks = (lines: Line[]): Chunk[] => {
  const chunks: Chunk[] = [];
  for (const l of lines) {
    let cur: Chunk['words'] = [];
    const flush = () => {
      if (cur.length) chunks.push({words: cur, s: cur[0].s, e: cur[cur.length - 1].e});
      cur = [];
    };
    for (const w of l.words) {
      cur.push(w);
      const chars = cur.map((x) => x.w).join(' ').length;
      if (cur.length >= 3 || chars > 14) flush();
    }
    flush();
  }
  // each chunk stays until the next starts (max +0.6s)
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    chunks[i].e = next ? Math.min(next.s, chunks[i].e + 0.6) : chunks[i].e + 0.8;
  }
  return chunks;
};

const clean = (w: string) => w.replace(/[«».,:;]/g, '').toUpperCase();

export const Subtitles: React.FC<{chunks: Chunk[]; t: number; y?: number}> = ({chunks, t, y = 1400}) => {
  const c = chunks.find((x) => t >= x.s && t < x.e);
  if (!c) return null;
  const pop = interpolate(t - c.s, [0, 0.08, 0.16], [0.85, 1.06, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '10px 22px', transform: `scale(${pop})`}}>
      {c.words.map((w, i) => {
        const active = t >= w.s && (t < (c.words[i + 1]?.s ?? c.e));
        return (
          <span
            key={i}
            style={{
              fontFamily: 'Inter, Arial, sans-serif',
              fontWeight: 900,
              fontStyle: 'italic',
              fontSize: 104,
              lineHeight: 1.1,
              color: '#ffffff',
              WebkitTextStroke: '14px #000',
              paintOrder: 'stroke fill',
              padding: '0 18px',
              borderRadius: 18,
              background: active ? '#e3141b' : 'transparent',
              border: active ? '6px solid #000' : '6px solid transparent',
              transform: active ? 'rotate(-2deg) scale(1.05)' : 'none',
              textShadow: '0 8px 0 rgba(0,0,0,0.35)',
            }}
          >
            {clean(w.w)}
          </span>
        );
      })}
    </div>
  );
};

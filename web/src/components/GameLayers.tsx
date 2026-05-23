// ========================================
// GameLayers — 背景/立绘/CG 图层
// ========================================

import React, { useState, useEffect } from 'react';

// ---- BgLayer ----
interface BgLayerProps { src: string; fade?: number; }
export const BgLayer: React.FC<BgLayerProps> = ({ src, fade }) => {
  const [current, setCurrent] = useState(src);
  const [opacity, setOpacity] = useState(1);
  const [prev, setPrev] = useState<string | null>(null);

  useEffect(() => {
    if (src !== current) {
      const d = fade ?? 500;
      setPrev(current);
      setCurrent(src);
      setOpacity(0);
      requestAnimationFrame(() => setOpacity(1));
      const t = setTimeout(() => setPrev(null), d + 100);
      return () => clearTimeout(t);
    }
  }, [src]);

  const s: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: `opacity ${fade ?? 500}ms ease` };
  return <>
    {prev && <img src={prev} alt="" style={{ ...s, opacity: 0, zIndex: 0 }} />}
    {current && <img src={current} alt="" style={{ ...s, opacity, zIndex: 1 }} onError={e => { (e.target as HTMLElement).style.display = 'none'; }} />}
  </>;
};

// ---- CharLayer ----
interface CharData { name: string; image: string; position: string; layer: number; opacity: number; }
interface CharLayerProps { chars: CharData[]; positions: Record<string, string>; }
export const CharLayer: React.FC<CharLayerProps> = ({ chars, positions }) => (
  <>
    {[...chars].sort((a, b) => a.layer - b.layer).map(c => (
      <img key={c.name} src={c.image} alt={c.name} style={{
        position: 'absolute', bottom: '0', left: positions[c.position] || '50%',
        transform: 'translateX(-50%)', maxHeight: '75%', maxWidth: '38%',
        objectFit: 'contain', opacity: c.opacity,
        transition: 'opacity 300ms ease, left 500ms ease',
        zIndex: 10 + c.layer, pointerEvents: 'none',
      }} onError={e => { (e.target as HTMLElement).style.display = 'none'; }} />
    ))}
  </>
);

// ---- CgOverlay ----
interface CgOverlayProps { src: string | null; fade?: number; onClose: () => void; }
export const CgOverlay: React.FC<CgOverlayProps> = ({ src, fade, onClose }) => {
  if (!src) return null;
  return (
    <div onClick={onClose} style={{
      position: 'absolute', inset: 0, zIndex: 500,
      background: 'rgba(0,0,0,0.9)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      animation: `fadeIn ${fade ?? 300}ms ease-out`,
      cursor: 'pointer',
    }}>
      <img src={src} alt="CG" style={{ maxWidth: '92%', maxHeight: '92%', objectFit: 'contain', pointerEvents: 'none' }}
        onError={e => { (e.target as HTMLElement).style.display = 'none'; }} />
      <div style={{ position: 'absolute', bottom: '30px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>点击关闭</div>
    </div>
  );
};

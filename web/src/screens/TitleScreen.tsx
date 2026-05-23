// ========================================
// TitleScreen — 全中文界面
// ========================================

import React, { useEffect, useState, useRef } from 'react';
import { GlassOverlay } from '../components/GlassOverlay';
import { useTheme } from '../hooks/useTheme';
import { useSaveStore } from '../store/saveStore';
import { parseScript, getLabelsByAnnotation } from '../engine/parser';

interface Props {
  onStart: () => void;
  onContinue: () => void;
  onLoad: (returnToGame: () => void) => void;
  onSettings: (returnToGame: () => void) => void;
  onEndings: (returnToGame: () => void) => void;
  onGallery: (type: 'cg' | 'music', label: string) => void;
  /** 如果是从游戏内返回的，提供回到游戏的回调 */
  returnToGame?: () => void;
}

export const TitleScreen: React.FC<Props> = ({ onStart, onContinue, onLoad, onSettings, onEndings, onGallery, returnToGame }) => {
  const theme = useTheme();
  const hasSave = useSaveStore(s => s.hasAny());
  const [cgLabels, setCgLabels] = useState<{ name: string }[]>([]);
  const [musicLabels, setMusicLabels] = useState<{ name: string }[]>([]);
  const [showVideo, setShowVideo] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    fetch('/game.pgn').then(r => r.text()).then(script => {
      const lines = parseScript(script);
      setCgLabels(getLabelsByAnnotation(lines, '@gallery_cg'));
      setMusicLabels(getLabelsByAnnotation(lines, '@gallery_music'));
    }).catch(() => {});
    setTimeout(() => setVisible(true), 500);
    fetch('/archive/video/opening.mp4', { method: 'HEAD' }).catch(() => setShowVideo(false));
  }, []);

  if (!theme) return <div className="screen" style={{ background: '#0a0a0a', alignItems: 'center', justifyContent: 'center' }}><div style={{ color: '#8888a0' }}>加载中...</div></div>;

  const ts = theme.titleScreen;
  const bg = ts.background || '';

  // 按钮列表（全中文）
  const buttons: { label: string; onClick: () => void; disabled?: boolean; primary?: boolean }[] = [
    { label: '开始游戏', onClick: onStart, primary: true },
    { label: '继续游戏', onClick: onContinue, disabled: !hasSave },
    { label: '读取存档', onClick: () => onLoad(() => {}) },
    ...cgLabels.map(g => ({ label: `CG画廊 · ${g.name}`, onClick: () => onGallery('cg', g.name) })),
    ...musicLabels.map(g => ({ label: `音乐鉴赏 · ${g.name}`, onClick: () => onGallery('music', g.name) })),
    { label: '结局进度', onClick: () => onEndings(() => {}) },
    { label: '游戏设置', onClick: () => onSettings(() => {}) },
    { label: '退出游戏', onClick: () => window.close() },
  ];

  const align = (ts as Record<string, unknown>).alignment as string || 'center';

  return (
    <div className="screen" style={{ background: bg ? `url(${bg}) center/cover no-repeat` : '#0a0a0a' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }} />

      {showVideo && (
        <video src="/archive/video/opening.mp4" autoPlay
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 5 }}
          onEnded={() => setShowVideo(false)} onClick={() => setShowVideo(false)}
          onError={() => setShowVideo(false)} />
      )}

      <div style={{
        position: 'relative', zIndex: 10, flex: 1,
        display: 'flex', flexDirection: 'column',
        alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
        justifyContent: 'center',
        paddingLeft: align === 'left' ? '8%' : '0',
        paddingRight: align === 'right' ? '8%' : '0',
        paddingTop: align === 'center' ? '10vh' : '0',
      }}>
        {ts.logo ? (
          <img src={ts.logo} alt="" style={{ maxWidth: '50%', maxHeight: '180px', marginBottom: '24px', objectFit: 'contain' }}
            onError={e => { e.currentTarget.style.display = 'none'; }} />
        ) : (
          <div style={{ marginBottom: '8px' }}>
            <h1 style={{
              fontSize: ts.titleStyle?.fontSize || '52px', color: ts.titleStyle?.color || '#fff',
              letterSpacing: ts.titleStyle?.letterSpacing || '10px', fontWeight: 200,
              textShadow: '0 0 60px rgba(255,255,255,0.15)',
            }}>{theme.meta.title}</h1>
          </div>
        )}
        <p style={{ fontSize: ts.subtitleStyle?.fontSize || '15px', color: ts.subtitleStyle?.color || 'rgba(255,255,255,0.45)', letterSpacing: '6px', marginBottom: '60px' }}>{theme.meta.author}</p>

        <GlassOverlay style={{
          padding: '28px 40px', borderRadius: '18px', minWidth: '280px', maxWidth: '420px', width: '90%',
          opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(12px)',
          transition: 'all 0.8s ease-out',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {buttons.map(b => (
              <button key={b.label} onClick={b.onClick} disabled={b.disabled} style={{
                padding: b.primary ? '14px 32px' : '12px 28px',
                fontSize: b.primary ? '18px' : '15px',
                color: b.disabled ? '#444' : (b.primary ? '#fff' : '#ccc'),
                fontWeight: b.primary ? 500 : 400,
                background: b.primary ? 'rgba(255,255,255,0.1)' : 'transparent',
                borderRadius: '8px', cursor: b.disabled ? 'not-allowed' : 'pointer',
                opacity: b.disabled ? 0.35 : 1, transition: 'all 0.25s',
                letterSpacing: '1px', marginBottom: b.primary ? '4px' : '0',
              }}
              onMouseEnter={e => { if (!b.disabled) { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = '#fff'; } }}
              onMouseLeave={e => { e.currentTarget.style.background = b.primary ? 'rgba(255,255,255,0.1)' : 'transparent'; e.currentTarget.style.color = b.disabled ? '#444' : (b.primary ? '#fff' : '#ccc'); }}
              >{b.label}</button>
            ))}
          </div>
        </GlassOverlay>

        <div style={{ position: 'absolute', bottom: '28px', fontSize: '12px', color: 'rgba(255,255,255,0.2)', letterSpacing: '3px' }}>
          {theme.meta.version || 'ver 1.0'} · PaperVisualNovel
        </div>
      </div>
    </div>
  );
};

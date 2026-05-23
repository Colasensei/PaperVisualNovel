// ========================================
// GalleryScreen — 简洁版 CG/音乐画廊
// ========================================

import React, { useState, useEffect } from 'react';
import { GlassOverlay } from '../components/GlassOverlay';
import { useGameStore } from '../store/gameStore';
import { parseScript, scanCGRegistry } from '../engine/parser';

interface Props { type: 'cg' | 'music'; labelName: string; onClose: () => void; }

export const GalleryScreen: React.FC<Props> = ({ type, labelName, onClose }) => {
  const gs = useGameStore();
  const [cgList, setCgList] = useState<{ file: string; name?: string; unlocked: boolean }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (type === 'cg') {
      fetch('/game.pgn').then(r => r.text()).then(script => {
        const lines = parseScript(script);
        const reg = scanCGRegistry(lines);
        setCgList(reg.map(r => ({ file: r.file, name: r.name, unlocked: gs.state.unlockedCGs.includes(r.file) })));
      }).catch(() => {});
    }
  }, [type]);

  const unlocked = cgList.filter(c => c.unlocked).length;

  return (
    <div className="screen" style={{ background: '#0a0a0a' }}>
      <GlassOverlay style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 28px', margin: '16px', borderRadius: '12px' }}>
        <h2 style={{ fontSize: '22px', color: '#fff', fontWeight: 300, letterSpacing: '4px' }}>
          {type === 'cg' ? 'CG 画廊' : '音乐鉴赏'}
          {type === 'cg' && <span style={{ fontSize: '14px', color: '#8888a0', marginLeft: '14px', fontWeight: 400 }}>{unlocked} / {cgList.length}</span>}
        </h2>
        <button onClick={onClose} style={{ fontSize: '15px', color: '#8888a0', padding: '8px 20px', background: 'rgba(255,255,255,0.06)', borderRadius: '8px', cursor: 'pointer' }}>返回</button>
      </GlassOverlay>

      {type === 'cg' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px', alignContent: 'start' }}>
          {cgList.map((cg, i) => (
            <div key={i} onClick={() => cg.unlocked && setSelected(cg.file)} style={{
              aspectRatio: '4/3', borderRadius: '10px', overflow: 'hidden',
              cursor: cg.unlocked ? 'pointer' : 'default',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
              transition: 'all 0.2s', position: 'relative',
            }}
            onMouseEnter={e => { if (cg.unlocked) { e.currentTarget.style.transform = 'scale(1.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; } }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; }}
            >
              {cg.unlocked ? (
                <>
                  <img src={cg.file} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.currentTarget.style.display = 'none'; }} />
                  {cg.name && <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '8px 12px', fontSize: '12px', color: '#fff', background: 'linear-gradient(transparent, rgba(0,0,0,0.7))' }}>{cg.name}</div>}
                </>
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#333', fontSize: '28px' }}>?</div>
              )}
            </div>
          ))}
          {cgList.length === 0 && <div style={{ gridColumn: '1/-1', textAlign: 'center', color: '#555', padding: '60px', fontSize: '15px' }}>暂无 CG — 继续游戏以解锁</div>}
        </div>
      )}

      {type === 'music' && (
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 40px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {gs.state.unlockedBGMs.length === 0 ? (
            <div style={{ textAlign: 'center', color: '#555', padding: '60px', fontSize: '15px' }}>暂无已解锁曲目 — 继续游戏以解锁</div>
          ) : (
            gs.state.unlockedBGMs.map((f, i) => (
              <GlassOverlay key={i} style={{ padding: '14px 20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ fontSize: '16px' }}>🎵</span>
                <span style={{ fontSize: '15px', color: '#e0e0e0' }}>{f.split('/').pop()?.replace(/\.[^.]+$/, '') || f}</span>
              </GlassOverlay>
            ))
          )}
        </div>
      )}

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: 'absolute', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.92)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <img src={selected} alt="" style={{ maxWidth: '90%', maxHeight: '90%', objectFit: 'contain' }} />
          <div style={{ position: 'absolute', bottom: '30px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>点击关闭</div>
        </div>
      )}
    </div>
  );
};

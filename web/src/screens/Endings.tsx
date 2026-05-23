// ========================================
// EndingScreen — 结局展示
// ========================================

import React from 'react';
import { GlassOverlay } from '../components/GlassOverlay';
import { useGameStore } from '../store/gameStore';
import { useThemeSync } from '../hooks/useTheme';

interface EndingScreenProps {
  endingName: string;
  onTitle: () => void;
}

export const EndingScreen: React.FC<EndingScreenProps> = ({ endingName, onTitle }) => {
  const theme = useThemeSync();
  const gameStore = useGameStore();
  const total = gameStore.state.allEndings.length;
  const collected = gameStore.state.collectedEndings.length;

  return (
    <div className="screen" style={{ background: '#0a0a0a', alignItems: 'center', justifyContent: 'center' }}>
      <GlassOverlay
        variant="standard"
        style={{
          padding: '48px 64px',
          borderRadius: '16px',
          textAlign: 'center',
          animation: 'fadeIn 1s ease-out',
        }}
      >
        <div style={{ fontSize: '14px', color: '#8888a0', letterSpacing: '4px', marginBottom: '20px' }}>
          ENDING
        </div>
        <h1 style={{
          fontSize: '36px', color: '#ffdd55', fontWeight: 300,
          marginBottom: '32px', letterSpacing: '4px',
        }}>
          {endingName}
        </h1>
        <div style={{ fontSize: '16px', color: '#c0c0c0', marginBottom: '32px' }}>
          已收集结局：{collected} / {total}
        </div>
        <button
          onClick={onTitle}
          style={{
            padding: '14px 48px', fontSize: '16px', color: '#e0e0e0',
            background: 'rgba(255,255,255,0.08)', borderRadius: '8px',
            transition: 'background 0.2s',
          }}
          onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.14)'; }}
          onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.08)'; }}
        >
          返回标题
        </button>
      </GlassOverlay>
    </div>
  );
};

// ========================================
// EndingListScreen — 结局进度列表
// ========================================

interface EndingListScreenProps {
  onClose: () => void;
}

export const EndingListScreen: React.FC<EndingListScreenProps> = ({ onClose }) => {
  const gameStore = useGameStore();
  const { allEndings, collectedEndings } = gameStore.state;

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute', inset: 0, zIndex: 1000,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <GlassOverlay
        variant="standard"
        style={{
          padding: '40px', borderRadius: '16px', minWidth: '380px',
        }}
      >
        <h2 style={{ fontSize: '24px', color: '#fff', fontWeight: 300, textAlign: 'center', marginBottom: '24px' }}>
          结局进度
        </h2>
        <div style={{ fontSize: '15px', color: '#8888a0', textAlign: 'center', marginBottom: '20px' }}>
          已收集 {collectedEndings.length} / {allEndings.length}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
          {allEndings.map((name) => {
            const unlocked = collectedEndings.includes(name);
            return (
              <div key={name} style={{
                padding: '10px 16px', borderRadius: '8px',
                background: unlocked ? 'rgba(255,221,85,0.08)' : 'rgba(255,255,255,0.03)',
                display: 'flex', alignItems: 'center', gap: '10px',
              }}>
                <span style={{ fontSize: '16px' }}>{unlocked ? '✅' : '🔒'}</span>
                <span style={{
                  fontSize: '15px',
                  color: unlocked ? '#e0e0e0' : '#555',
                }}>
                  {unlocked ? name : '???'}
                </span>
              </div>
            );
          })}
          {allEndings.length === 0 && (
            <div style={{ textAlign: 'center', color: '#555', fontSize: '14px' }}>
              暂无结局数据
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '12px', fontSize: '16px', color: '#e0e0e0',
            background: 'rgba(255,255,255,0.08)', borderRadius: '8px',
          }}
        >
          返回
        </button>
      </GlassOverlay>
    </GlassOverlay>
  );
};

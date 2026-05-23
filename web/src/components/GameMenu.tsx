// ========================================
// GameMenu — ESC 游戏菜单（毛玻璃遮罩）
// ========================================

import React from 'react';
import { GlassOverlay } from './GlassOverlay';

interface GameMenuProps {
  onClose: () => void;
  onSave: () => void;
  onLoad: () => void;
  onSettings: () => void;
  onTitle: () => void;
  onEndings?: () => void;
}

export const GameMenu: React.FC<GameMenuProps> = ({
  onClose,
  onSave,
  onLoad,
  onSettings,
  onTitle,
  onEndings,
}) => {
  const items = [
    { label: '继续游戏', action: onClose },
    { label: '保存进度', action: onSave },
    { label: '读取存档', action: onLoad },
    { label: '游戏设置', action: onSettings },
    ...(onEndings ? [{ label: '结局进度', action: onEndings }] : []),
    { label: '返回标题', action: onTitle },
  ];

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          minWidth: '280px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {items.map((item) => (
          <button
            key={item.label}
            onClick={item.action}
            style={{
              width: '100%',
              padding: '14px 32px',
              fontSize: '18px',
              color: '#e0e0e0',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '8px',
              transition: 'background 0.2s',
              textAlign: 'center',
            }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.14)'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </GlassOverlay>
  );
};

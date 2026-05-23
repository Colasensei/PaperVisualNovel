// ========================================
// DialogueHistory — 对话历史回看
// ========================================

import React, { useRef, useEffect } from 'react';
import { GlassOverlay } from './GlassOverlay';
import type { DialogueEntry } from '../engine/types';

interface DialogueHistoryProps {
  entries: DialogueEntry[];
  onClose: () => void;
}

export const DialogueHistory: React.FC<DialogueHistoryProps> = ({ entries, onClose }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries]);

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 950,
        animation: 'fadeIn 0.2s ease-out',
        padding: '40px',
      }}
      onClick={onClose}
    >
      <div
        style={{
          fontSize: '14px',
          color: '#8888a0',
          textAlign: 'center',
          marginBottom: '16px',
        }}
      >
        对话历史（点击任意处关闭）
      </div>
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0 20px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {entries.map((entry, i) => (
          <div key={i} style={{ marginBottom: '16px', opacity: 0.85 }}>
            {entry.name && (
              <div style={{
                fontSize: '13px',
                color: '#ffdd55',
                fontWeight: 600,
                marginBottom: '2px',
              }}>
                {entry.name}
              </div>
            )}
            <div style={{
              fontSize: entry.isNarrate ? '15px' : '16px',
              color: entry.isNarrate ? '#c0c0c0' : (entry.color || '#e0e0e0'),
              fontStyle: entry.isNarrate ? 'italic' : 'normal',
              lineHeight: 1.6,
            }}>
              {entry.text}
            </div>
          </div>
        ))}
        {entries.length === 0 && (
          <div style={{ textAlign: 'center', color: '#8888a0', marginTop: '40px' }}>
            暂无对话记录
          </div>
        )}
      </div>
    </GlassOverlay>
  );
};

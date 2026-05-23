// ========================================
// InputModal — 毛玻璃输入弹窗
// ========================================

import React, { useState, useRef, useEffect } from 'react';
import { GlassOverlay } from './GlassOverlay';

interface InputModalProps {
  prompt: string;
  onConfirm: (value: string) => void;
  onCancel: () => void;
}

export const InputModal: React.FC<InputModalProps> = ({ prompt, onConfirm, onCancel }) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    onConfirm(value || '');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 900,
      }}
    >
      <GlassOverlay
        variant="standard"
        style={{
          padding: '32px 40px',
          borderRadius: '16px',
          minWidth: '380px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ fontSize: '18px', color: '#e0e0e0', marginBottom: '20px', textAlign: 'center' }}>
          {prompt}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            width: '100%',
            padding: '12px 16px',
            fontSize: '18px',
            color: '#e0e0e0',
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px',
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />
        <div style={{ display: 'flex', gap: '12px', marginTop: '20px', justifyContent: 'center' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '8px 32px',
              fontSize: '16px',
              color: '#8888a0',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '8px',
            }}
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            style={{
              padding: '8px 32px',
              fontSize: '16px',
              color: '#e0e0e0',
              background: 'rgba(255,255,255,0.12)',
              borderRadius: '8px',
            }}
          >
            确定
          </button>
        </div>
      </GlassOverlay>
    </GlassOverlay>
  );
};

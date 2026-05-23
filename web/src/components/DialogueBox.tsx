// ========================================
// DialogueBox — 极简版：展示文本 + 选择支
// ========================================

import React from 'react';
import { GlassOverlay } from './GlassOverlay';
import { useTypewriter } from '../hooks/useTypewriter';
import { useThemeSync } from '../hooks/useTheme';
import type { ChoiceOption } from '../engine/types';

interface Props {
  text: string;
  name?: string;
  isNarrate: boolean;
  color?: string;
  onDone: () => void;
  choices?: ChoiceOption[];
  onChoice?: (i: number) => void;
}

export const DialogueBox: React.FC<Props> = ({ text, name, isNarrate, color, onDone, choices, onChoice }) => {
  const theme = useThemeSync();
  const { out, done } = useTypewriter(text);
  const box = theme.dialogueBox;
  const tcfg = isNarrate ? { ...box.text, ...box.narrateText } : box.text;

  // 打字完成 + 无选择 → 点任意处推进
  const handleClick = () => {
    if (done && !choices) onDone();
  };

  return (
    <div style={{
      position: 'absolute', bottom: box.marginBottom || '24px',
      left: '50%', transform: 'translateX(-50%)',
      width: '92%', maxWidth: '1000px', zIndex: 100,
    }}>
      {/* 选择支 */}
      {done && choices && choices.length > 0 && (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          gap: '10px', marginBottom: '14px',
        }}>
          <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.45)', letterSpacing: '2px' }}>— 做出选择 —</div>
          {choices.map((o, i) => (
            <button key={i} onClick={() => onChoice?.(i)} style={{
              width: '100%', maxWidth: '520px',
              padding: '14px 28px', fontSize: '18px',
              color: '#e0e0e0', background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px', cursor: 'pointer',
              transition: 'all 0.2s', textAlign: 'center',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.15)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
            >{o.text}</button>
          ))}
        </div>
      )}

      {/* 对话框 */}
      <GlassOverlay onClick={handleClick} style={{
        borderRadius: box.borderRadius || '14px',
        padding: box.padding || '22px 32px',
        minHeight: box.minHeight || '110px',
        cursor: done && !choices ? 'pointer' : 'default',
      }}>
        {!isNarrate && name && (
          <div style={{ fontSize: box.nameTag?.fontSize || '13px', color: box.nameTag?.color || '#ffdd55', fontWeight: 600, marginBottom: '4px' }}>{name}</div>
        )}
        <div style={{
          fontSize: tcfg?.fontSize || '21px',
          color: color || tcfg?.color || '#e0e0e0',
          lineHeight: tcfg?.lineHeight || '1.8',
          fontStyle: (tcfg?.fontStyle as never) || 'normal',
          textAlign: (tcfg?.textAlign as never) || 'left',
          whiteSpace: 'pre-wrap', wordBreak: 'break-word',
        }}>{out}</div>
        {done && !choices && (
          <div style={{ position: 'absolute', bottom: '14px', right: '24px', color: 'rgba(255,255,255,0.45)', fontSize: '14px', animation: 'blink 1.4s infinite' }}>▼</div>
        )}
      </GlassOverlay>
    </div>
  );
};

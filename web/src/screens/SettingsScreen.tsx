// ========================================
// SettingsScreen — 玩家设置画面
// ========================================

import React from 'react';
import { GlassOverlay } from '../components/GlassOverlay';
import { useSettingsStore } from '../store/settingsStore';

interface SettingsScreenProps {
  onClose: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ onClose }) => {
  const settings = useSettingsStore();

  const glassLabels = ['无效果', '轻度模糊', '标准模糊', '重度模糊'];

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute', inset: 0, zIndex: 1000,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <GlassOverlay
        variant="standard"
        style={{
          padding: '40px', borderRadius: '16px', minWidth: '420px', maxWidth: '500px',
        }}
      >
        <h2 style={{ fontSize: '24px', color: '#fff', fontWeight: 300, marginBottom: '32px', textAlign: 'center' }}>
          游戏设置
        </h2>

        {/* 文本速度 */}
        <SettingRow label="文本速度">
          <input
            type="range" min="0.1" max="3" step="0.1"
            value={settings.textSpeed}
            onChange={(e) => settings.update({ textSpeed: parseFloat(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span style={{ width: '40px', textAlign: 'right', fontSize: '14px', color: '#8888a0' }}>
            {settings.textSpeed.toFixed(1)}x
          </span>
        </SettingRow>

        {/* 自动模式等待系数 */}
        <SettingRow label="自动等待">
          <input
            type="range" min="0.05" max="0.5" step="0.01"
            value={settings.autoWaitCoeff}
            onChange={(e) => settings.update({ autoWaitCoeff: parseFloat(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span style={{ width: '40px', textAlign: 'right', fontSize: '14px', color: '#8888a0' }}>
            {settings.autoWaitCoeff.toFixed(2)}s
          </span>
        </SettingRow>

        {/* BGM 音量 */}
        <SettingRow label="BGM 音量">
          <input
            type="range" min="0" max="1" step="0.05"
            value={settings.bgmVolume}
            onChange={(e) => settings.update({ bgmVolume: parseFloat(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span style={{ width: '40px', textAlign: 'right', fontSize: '14px', color: '#8888a0' }}>
            {Math.round(settings.bgmVolume * 100)}%
          </span>
        </SettingRow>

        {/* SFX 音量 */}
        <SettingRow label="音效音量">
          <input
            type="range" min="0" max="1" step="0.05"
            value={settings.sfxVolume}
            onChange={(e) => settings.update({ sfxVolume: parseFloat(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span style={{ width: '40px', textAlign: 'right', fontSize: '14px', color: '#8888a0' }}>
            {Math.round(settings.sfxVolume * 100)}%
          </span>
        </SettingRow>

        {/* Voice 音量 */}
        <SettingRow label="语音音量">
          <input
            type="range" min="0" max="1" step="0.05"
            value={settings.voiceVolume}
            onChange={(e) => settings.update({ voiceVolume: parseFloat(e.target.value) })}
            style={{ flex: 1 }}
          />
          <span style={{ width: '40px', textAlign: 'right', fontSize: '14px', color: '#8888a0' }}>
            {Math.round(settings.voiceVolume * 100)}%
          </span>
        </SettingRow>

        {/* 毛玻璃档位 */}
        <SettingRow label="毛玻璃效果">
          <div style={{ display: 'flex', gap: '6px', flex: 1 }}>
            {glassLabels.map((label, i) => (
              <button
                key={i}
                onClick={() => settings.update({ glassLevel: i })}
                style={{
                  flex: 1, padding: '6px 8px', fontSize: '13px', borderRadius: '6px',
                  color: settings.glassLevel === i ? '#fff' : '#8888a0',
                  background: settings.glassLevel === i ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.04)',
                  transition: 'all 0.2s',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </SettingRow>

        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          style={{
            width: '100%', marginTop: '32px', padding: '12px',
            fontSize: '16px', color: '#e0e0e0', background: 'rgba(255,255,255,0.08)',
            borderRadius: '8px',
          }}
        >
          返回
        </button>
      </GlassOverlay>
    </GlassOverlay>
  );
};

const SettingRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div style={{
    display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px',
  }}>
    <span style={{ fontSize: '15px', color: '#c0c0c0', width: '80px', flexShrink: 0 }}>{label}</span>
    {children}
  </div>
);

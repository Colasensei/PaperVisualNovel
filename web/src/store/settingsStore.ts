// ========================================
// 玩家设置 Zustand Store（localStorage 持久化）
// ========================================

import { create } from 'zustand';

export interface PlayerSettings {
  textSpeed: number;       // 文本速度倍率 0.1 ~ 3.0
  autoWaitCoeff: number;   // 自动模式等待系数（秒/字）
  bgmVolume: number;       // 0 ~ 1
  sfxVolume: number;       // 0 ~ 1
  voiceVolume: number;     // 0 ~ 1
  glassLevel: number;      // 0=无 1=轻度 2=标准 3=重度
  language: string;        // 预留
}

const defaultSettings: PlayerSettings = {
  textSpeed: 1.0,
  autoWaitCoeff: 0.15,
  bgmVolume: 0.7,
  sfxVolume: 0.8,
  voiceVolume: 0.8,
  glassLevel: 2,
  language: 'zh-CN',
};

const STORAGE_KEY = 'pvn_settings';

function loadFromStorage(): PlayerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return { ...defaultSettings, ...JSON.parse(raw) };
    }
  } catch { /* ignore */ }
  return { ...defaultSettings };
}

interface SettingsStore extends PlayerSettings {
  update: (partial: Partial<PlayerSettings>) => void;
  reset: () => void;
}

export const useSettingsStore = create<SettingsStore>((set, get) => {
  const initial = loadFromStorage();

  return {
    ...initial,

    update: (partial) => {
      const next = { ...get(), ...partial };
      // 持久化
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          textSpeed: next.textSpeed,
          autoWaitCoeff: next.autoWaitCoeff,
          bgmVolume: next.bgmVolume,
          sfxVolume: next.sfxVolume,
          voiceVolume: next.voiceVolume,
          glassLevel: next.glassLevel,
          language: next.language,
        }));
      } catch { /* ignore */ }
      set(partial);
    },

    reset: () => {
      set(defaultSettings);
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    },
  };
});

/** 根据毛玻璃档位返回对应的 CSS blur 值 */
export function getGlassStyle(level: number): {
  backdropFilter: string;
  background: string;
} {
  switch (level) {
    case 0: // 无效果 → 纯半透明
      return {
        backdropFilter: 'none',
        background: 'rgba(0, 0, 0, 0.55)',
      };
    case 1: // 轻度
      return {
        backdropFilter: 'blur(6px) saturate(150%)',
        background: 'rgba(0, 0, 0, 0.3)',
      };
    case 2: // 标准
      return {
        backdropFilter: 'blur(16px) saturate(180%)',
        background: 'rgba(0, 0, 0, 0.25)',
      };
    case 3: // 重度
      return {
        backdropFilter: 'blur(28px) saturate(200%)',
        background: 'rgba(0, 0, 0, 0.2)',
      };
    default:
      return {
        backdropFilter: 'blur(16px) saturate(180%)',
        background: 'rgba(0, 0, 0, 0.25)',
      };
  }
}

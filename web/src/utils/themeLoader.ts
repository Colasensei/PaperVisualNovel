// ========================================
// visual.json 主题加载器
// ========================================

import type { ThemeConfig } from '../engine/types';

let cachedTheme: ThemeConfig | null = null;

/** 加载 visual.json */
export async function loadTheme(): Promise<ThemeConfig> {
  if (cachedTheme) return cachedTheme;

  try {
    const response = await fetch('/visual.json');
    if (!response.ok) {
      console.warn('[Theme] visual.json 加载失败，使用默认主题');
      return getDefaultTheme();
    }
    const theme = await response.json();
    // 深度合并默认值
    cachedTheme = deepMerge(getDefaultTheme(), theme);
    return cachedTheme;
  } catch (e) {
    console.warn('[Theme] visual.json 加载异常，使用默认主题:', e);
    cachedTheme = getDefaultTheme();
    return cachedTheme;
  }
}

/** 获取缓存的 theme（同步，需先调用 loadTheme） */
export function getTheme(): ThemeConfig {
  return cachedTheme ?? getDefaultTheme();
}

/** 清除缓存 */
export function clearThemeCache(): void {
  cachedTheme = null;
}

function getDefaultTheme(): ThemeConfig {
  return {
    meta: { title: 'PaperVisualNovel', author: '游戏作者' },
    titleScreen: {
      background: '',
      logo: '',
      titleStyle: { fontSize: '48px', color: '#ffffff', letterSpacing: '8px', fontWeight: '300' },
      subtitleStyle: { fontSize: '16px', color: '#8888a0', letterSpacing: '4px' },
      menuStyle: { glassBlur: '20px', glassOpacity: '0.25' },
      buttonStyle: {
        fontSize: '18px', color: '#e0e0e0', hoverColor: '#ffffff',
        bgColor: 'rgba(255,255,255,0.06)', hoverBgColor: 'rgba(255,255,255,0.14)',
        borderRadius: '8px', padding: '12px 48px',
      },
    },
    dialogueBox: {
      position: 'bottom',
      glassBlur: '16px', glassSaturation: '180%',
      bgColor: 'rgba(0,0,0,0.35)', borderRadius: '12px',
      padding: '20px 28px', marginBottom: '24px', minHeight: '100px',
      nameTag: { fontSize: '14px', color: '#ffdd55', fontWeight: '600', marginBottom: '6px' },
      text: { fontSize: '20px', color: '#e0e0e0', lineHeight: '1.7', letterSpacing: '1px' },
      narrateText: { fontSize: '20px', color: '#c0c0c0', fontStyle: 'italic', textAlign: 'center', lineHeight: '1.8' },
    },
    choicePanel: {
      display: 'inline',
      buttonStyle: {
        fontSize: '18px', color: '#e0e0e0',
        bgColor: 'rgba(255,255,255,0.06)', hoverBgColor: 'rgba(255,255,255,0.16)',
        borderRadius: '8px', padding: '10px 32px', marginBottom: '8px',
      },
    },
    colors: {
      black: '#888888', blue: '#5599ff', green: '#55cc88', aqua: '#55cccc',
      red: '#ff5555', purple: '#cc88ff', yellow: '#ffdd55', white: '#e0e0e0', gray: '#8888a0',
    },
    transitions: { bgFade: 500, cgFade: 300, charFade: 300 },
    charPositions: { left: '15%', center: '50%', right: '85%' },
    continueIndicator: {
      type: 'triangle', position: 'bottom-right', animation: 'blink',
      color: 'rgba(255,255,255,0.6)', size: '16px',
    },
    toolbar: {
      position: 'dialogue-top-right',
      items: ['menu', 'auto', 'quicksave', 'quickload', 'history'],
      buttonStyle: { fontSize: '13px', color: 'rgba(255,255,255,0.55)', hoverColor: 'rgba(255,255,255,0.9)', padding: '4px 10px' },
    },
    styles: {},
  };
}

/** 深度合并 */
function deepMerge<T extends Record<string, unknown>>(base: T, override: Partial<T>): T {
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof T)[]) {
    const ov = override[key];
    const bv = base[key];
    if (ov && typeof ov === 'object' && !Array.isArray(ov) && bv && typeof bv === 'object' && !Array.isArray(bv)) {
      result[key] = deepMerge(bv as Record<string, unknown>, ov as Record<string, unknown>) as T[keyof T];
    } else if (ov !== undefined) {
      result[key] = ov as T[keyof T];
    }
  }
  return result;
}

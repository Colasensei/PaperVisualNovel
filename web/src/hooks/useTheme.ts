// ========================================
// useTheme — React hook 访问 visual.json 主题
// ========================================

import { useEffect, useState } from 'react';
import { loadTheme, type ThemeConfig, getTheme } from '../utils/themeLoader';

export function useTheme(): ThemeConfig | null {
  const [theme, setTheme] = useState<ThemeConfig | null>(null);

  useEffect(() => {
    loadTheme().then(setTheme);
  }, []);

  return theme;
}

/** 同步版本（需要先加载） */
export function useThemeSync(): ThemeConfig {
  return getTheme();
}

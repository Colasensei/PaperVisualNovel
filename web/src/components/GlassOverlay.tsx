// ========================================
// GlassOverlay — 毛玻璃容器
// ========================================

import React from 'react';
import { useSettingsStore, getGlassStyle } from '../store/settingsStore';

interface GlassOverlayProps {
  children: React.ReactNode;
  variant?: 'standard' | 'heavy' | 'light';
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const GlassOverlay: React.FC<GlassOverlayProps> = ({
  children,
  variant = 'standard',
  className = '',
  style,
  onClick,
}) => {
  const glassLevel = useSettingsStore((s) => s.glassLevel);
  const glassStyle = getGlassStyle(glassLevel);

  const variantOverride = variant === 'heavy'
    ? { backdropFilter: `blur(${Math.max(24, parseInt(String(glassStyle.backdropFilter.match(/\d+/)?.[0] || '16')) + 8)}px) saturate(200%)` }
    : variant === 'light'
    ? { backdropFilter: `blur(${Math.max(4, parseInt(String(glassStyle.backdropFilter.match(/\d+/)?.[0] || '16')) - 8)}px) saturate(150%)` }
    : {};

  return (
    <div
      className={`glass ${variant === 'heavy' ? 'glass-heavy' : variant === 'light' ? 'glass-light' : ''} ${className}`}
      style={{
        ...glassStyle,
        ...variantOverride,
        ...style,
      }}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

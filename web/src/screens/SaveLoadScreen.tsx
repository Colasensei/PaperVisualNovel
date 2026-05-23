// ========================================
// SaveLoadScreen — 存档/读档画面
// ========================================

import React, { useEffect } from 'react';
import { GlassOverlay } from '../components/GlassOverlay';
import { useSaveStore, type SaveSlot } from '../store/saveStore';

interface SaveLoadScreenProps {
  mode: 'save' | 'load';
  onClose: () => void;
  onLoad?: (slot: SaveSlot) => void;
  currentSummary?: string;
  onSave?: (slot: number) => void;
}

export const SaveLoadScreen: React.FC<SaveLoadScreenProps> = ({
  mode, onClose, onLoad, currentSummary, onSave,
}) => {
  const { slots, loadSlots, remove } = useSaveStore();

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const handleSlotClick = (slot: number) => {
    if (mode === 'save' && onSave) {
      onSave(slot);
    } else if (mode === 'load' && onLoad) {
      const data = slots[slot];
      if (data) onLoad(data);
    }
  };

  const handleDelete = (e: React.MouseEvent, slot: number) => {
    e.stopPropagation();
    if (confirm('确定删除此存档？')) {
      remove(slot);
    }
  };

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute', inset: 0, zIndex: 1000,
        display: 'flex', flexDirection: 'column', padding: '40px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', color: '#fff', fontWeight: 300 }}>
          {mode === 'save' ? '保存进度' : '读取存档'}
        </h2>
        <button onClick={onClose} style={{
          fontSize: '16px', color: '#8888a0', padding: '8px 16px',
          background: 'rgba(255,255,255,0.06)', borderRadius: '8px',
        }}>
          返回
        </button>
      </div>

      <div style={{
        flex: 1, overflowY: 'auto',
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '12px', alignContent: 'start',
      }}>
        {/* 自动存档 */}
        <SlotCard
          slot={0}
          data={slots[0]}
          isAuto
          onClick={() => handleSlotClick(0)}
          onDelete={(e) => handleDelete(e, 0)}
          mode={mode}
        />

        {/* 手动存档 1-20 */}
        {Array.from({ length: 20 }, (_, i) => i + 1).map((slot) => (
          <SlotCard
            key={slot}
            slot={slot}
            data={slots[slot]}
            onClick={() => handleSlotClick(slot)}
            onDelete={(e) => handleDelete(e, slot)}
            mode={mode}
          />
        ))}
      </div>
    </GlassOverlay>
  );
};

interface SlotCardProps {
  slot: number;
  data: SaveSlot | null;
  isAuto?: boolean;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
  mode: 'save' | 'load';
}

const SlotCard: React.FC<SlotCardProps> = ({ slot, data, isAuto, onClick, onDelete, mode }) => (
  <GlassOverlay
    variant="light"
    onClick={onClick}
    style={{
      padding: '16px', borderRadius: '12px', cursor: 'pointer',
      minHeight: '80px', display: 'flex', flexDirection: 'column', gap: '8px',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: '14px', color: '#8888a0' }}>
        {isAuto ? '自动存档' : `存档 ${slot}`}
      </span>
      {data && (
        <button onClick={onDelete} style={{
          fontSize: '12px', color: '#ff5555', padding: '2px 8px',
          background: 'rgba(255,85,85,0.1)', borderRadius: '4px',
        }}>
          删除
        </button>
      )}
    </div>
    {data ? (
      <>
        <div style={{ fontSize: '13px', color: '#c0c0c0' }}>{data.timestamp}</div>
        <div style={{ fontSize: '14px', color: '#e0e0e0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {data.summary || '(空)'}
        </div>
      </>
    ) : (
      <div style={{ fontSize: '14px', color: '#555', fontStyle: 'italic' }}>
        {mode === 'save' ? '— 空槽位，点击保存 —' : '— 空 —'}
      </div>
    )}
  </GlassOverlay>
);

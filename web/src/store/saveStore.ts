// ========================================
// 存档 Zustand Store（IndexedDB）
// ========================================

import { create } from 'zustand';
import type { GameState } from '../engine/types';

export interface SaveSlot {
  slot: number;        // 0 = 自动存档，1-20 = 手动存档
  timestamp: string;
  summary: string;     // 当前对话文本摘要
  gameState: GameState;
  currentLine: number;
  scriptPath: string;  // 脚本标识（固定为 'game'）
}

interface SaveStore {
  slots: (SaveSlot | null)[];
  loading: boolean;

  loadSlots: () => Promise<void>;
  save: (slot: number, state: GameState, currentLine: number, summary: string) => Promise<void>;
  load: (slot: number) => Promise<SaveSlot | null>;
  remove: (slot: number) => Promise<void>;
  getLatest: () => Promise<SaveSlot | null>;
  hasAny: () => boolean;
}

const DB_NAME = 'pvn_saves';
const DB_VERSION = 1;
const STORE_NAME = 'saves';
const TOTAL_SLOTS = 21; // 0-20

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'slot' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export const useSaveStore = create<SaveStore>((set, get) => ({
  slots: new Array(TOTAL_SLOTS).fill(null),
  loading: false,

  loadSlots: async () => {
    set({ loading: true });
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const allRequest = store.getAll();

      const allSlots: SaveSlot[] = await new Promise((resolve, reject) => {
        allRequest.onsuccess = () => resolve(allRequest.result);
        allRequest.onerror = () => reject(allRequest.error);
      });

      const slots: (SaveSlot | null)[] = new Array(TOTAL_SLOTS).fill(null);
      for (const s of allSlots) {
        if (s.slot >= 0 && s.slot < TOTAL_SLOTS) {
          slots[s.slot] = s;
        }
      }
      set({ slots, loading: false });
    } catch (e) {
      console.error('[SaveStore] 加载存档失败:', e);
      set({ loading: false });
    }
  },

  save: async (slot, state, currentLine, summary) => {
    const data: SaveSlot = {
      slot,
      timestamp: new Date().toLocaleString('zh-CN'),
      summary,
      gameState: state,
      currentLine,
      scriptPath: 'game',
    };

    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(data);

      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });

      // 更新本地列表
      set((s) => {
        const newSlots = [...s.slots];
        newSlots[slot] = data;
        return { slots: newSlots };
      });
    } catch (e) {
      console.error('[SaveStore] 保存失败:', e);
    }
  },

  load: async (slot) => {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(slot);

      const result: SaveSlot | undefined = await new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });

      return result || null;
    } catch (e) {
      console.error('[SaveStore] 读档失败:', e);
      return null;
    }
  },

  remove: async (slot) => {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(slot);

      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });

      set((s) => {
        const newSlots = [...s.slots];
        newSlots[slot] = null;
        return { slots: newSlots };
      });
    } catch (e) {
      console.error('[SaveStore] 删除失败:', e);
    }
  },

  getLatest: async () => {
    // 优先返回自动存档 (slot 0)，否则返回最近的手动存档
    const autoSave = get().slots[0];
    if (autoSave) return autoSave;

    let latest: SaveSlot | null = null;
    for (const s of get().slots) {
      if (s && (!latest || s.timestamp > latest.timestamp)) {
        latest = s;
      }
    }
    return latest;
  },

  hasAny: () => get().slots.some((s) => s !== null),
}));

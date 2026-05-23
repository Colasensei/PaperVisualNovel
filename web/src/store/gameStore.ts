// ========================================
// 游戏状态 Zustand Store
// ========================================

import { create } from 'zustand';
import type { GameState } from '../engine/types';

interface GameStore {
  // 状态
  state: GameState;
  currentLine: number;
  scriptLines: string[];
  isRunning: boolean;

  // 变量操作
  setVar: (name: string, value: number) => void;
  addVar: (name: string, value: number) => void;
  getVar: (name: string) => number;
  hasVar: (name: string) => boolean;

  // 字符串变量
  setStringVar: (name: string, value: string) => void;
  getStringVar: (name: string) => string;
  hasStringVar: (name: string) => boolean;

  // 选择历史
  recordChoice: (choice: string) => void;

  // 结局
  addEnding: (name: string) => void;
  registerEnding: (name: string) => void;

  // CG 管理
  unlockCG: (file: string) => void;
  isCGUnlocked: (file: string) => boolean;

  // BGM 管理
  unlockBGM: (file: string) => void;

  // 流程控制
  setCurrentLine: (line: number) => void;
  setScriptLines: (lines: string[]) => void;
  setRunning: (running: boolean) => void;

  // 序列化
  clear: () => void;
  serializeState: () => string;
  deserializeState: (data: string) => void;
}

const initialState: GameState = {
  variables: {},
  stringVars: {},
  choiceHistory: [],
  collectedEndings: [],
  allEndings: [],
  unlockedCGs: [],
  unlockedBGMs: [],
};

export const useGameStore = create<GameStore>((set, get) => ({
  state: { ...initialState },
  currentLine: 0,
  scriptLines: [],
  isRunning: false,

  setVar: (name, value) =>
    set((s) => ({ state: { ...s.state, variables: { ...s.state.variables, [name]: value } } })),

  addVar: (name, value) =>
    set((s) => ({
      state: {
        ...s.state,
        variables: { ...s.state.variables, [name]: (s.state.variables[name] ?? 0) + value },
      },
    })),

  getVar: (name) => get().state.variables[name] ?? 0,
  hasVar: (name) => name in get().state.variables,

  setStringVar: (name, value) =>
    set((s) => ({
      state: { ...s.state, stringVars: { ...s.state.stringVars, [name]: value } },
    })),

  getStringVar: (name) => get().state.stringVars[name] ?? '',
  hasStringVar: (name) => name in get().state.stringVars,

  recordChoice: (choice) =>
    set((s) => ({
      state: { ...s.state, choiceHistory: [...s.state.choiceHistory, choice] },
    })),

  addEnding: (name) =>
    set((s) => {
      if (s.state.collectedEndings.includes(name)) return s;
      return {
        state: { ...s.state, collectedEndings: [...s.state.collectedEndings, name] },
      };
    }),

  registerEnding: (name) =>
    set((s) => {
      if (s.state.allEndings.includes(name)) return s;
      return { state: { ...s.state, allEndings: [...s.state.allEndings, name] } };
    }),

  unlockCG: (file) =>
    set((s) => {
      if (s.state.unlockedCGs.includes(file)) return s;
      return { state: { ...s.state, unlockedCGs: [...s.state.unlockedCGs, file] } };
    }),

  isCGUnlocked: (file) => get().state.unlockedCGs.includes(file),

  unlockBGM: (file) =>
    set((s) => {
      if (s.state.unlockedBGMs.includes(file)) return s;
      return { state: { ...s.state, unlockedBGMs: [...s.state.unlockedBGMs, file] } };
    }),

  setCurrentLine: (line) => set({ currentLine: line }),
  setScriptLines: (lines) => set({ scriptLines: lines }),
  setRunning: (running) => set({ isRunning: running }),

  clear: () =>
    set({
      state: { ...initialState },
      currentLine: 0,
      scriptLines: [],
      isRunning: false,
    }),

  serializeState: () => {
    const s = get().state;
    return JSON.stringify({
      variables: s.variables,
      stringVars: s.stringVars,
      choiceHistory: s.choiceHistory,
      collectedEndings: s.collectedEndings,
      allEndings: s.allEndings,
      unlockedCGs: s.unlockedCGs,
      unlockedBGMs: s.unlockedBGMs,
    });
  },

  deserializeState: (data) => {
    try {
      const parsed = JSON.parse(data);
      set({
        state: {
          variables: parsed.variables || {},
          stringVars: parsed.stringVars || {},
          choiceHistory: parsed.choiceHistory || [],
          collectedEndings: parsed.collectedEndings || [],
          allEndings: parsed.allEndings || [],
          unlockedCGs: parsed.unlockedCGs || [],
          unlockedBGMs: parsed.unlockedBGMs || [],
        },
      });
    } catch (e) {
      console.error('[GameStore] 存档反序列化失败:', e);
    }
  },
}));

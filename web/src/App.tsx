// ========================================
// App.tsx — 正确的导航：设置/存档返回来源画面
// ========================================

import React, { useState, useCallback, useRef } from 'react';
import { useGameStore } from './store/gameStore';
import { useSaveStore, type SaveSlot } from './store/saveStore';
import { TitleScreen } from './screens/TitleScreen';
import { GameScreen } from './screens/GameScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { SaveLoadScreen } from './screens/SaveLoadScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { EndingScreen, EndingListScreen } from './screens/Endings';

type ScreenId = 'title' | 'game' | 'gallery' | 'save' | 'load' | 'settings' | 'ending' | 'endingList';
type Screen = { id: 'title' }
  | { id: 'game'; startLabel?: string }
  | { id: 'gallery'; type: 'cg' | 'music'; labelName: string }
  | { id: 'save' }
  | { id: 'load' }
  | { id: 'settings' }
  | { id: 'ending'; name: string }
  | { id: 'endingList' };

export const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>({ id: 'title' });
  const prevRef = useRef<ScreenId>('title');
  const gameStore = useGameStore();
  const saveStore = useSaveStore();

  const navigate = useCallback((s: Screen) => {
    prevRef.current = screen.id;
    setScreen(s);
  }, [screen.id]);

  const goBack = useCallback(() => {
    // 恢复到上一个画面
    if (prevRef.current === 'game') {
      setScreen({ id: 'game' });
    } else {
      setScreen({ id: 'title' });
    }
  }, []);

  const goTitle = useCallback(() => {
    gameStore.clear();
    setScreen({ id: 'title' });
  }, [gameStore]);

  const goGame = useCallback((startLabel?: string) => {
    setScreen({ id: 'game', startLabel });
  }, []);

  // title screen callbacks
  const fromTitle = {
    onStart: () => goGame(),
    onContinue: async () => {
      const latest = await saveStore.getLatest();
      if (latest) {
        gameStore.deserializeState(JSON.stringify(latest.gameState));
        gameStore.setCurrentLine(latest.currentLine);
        goGame();
      }
    },
    onLoad: (back: () => void) => { navigate({ id: 'load' }); },
    onSettings: (back: () => void) => { navigate({ id: 'settings' }); },
    onEndings: (back: () => void) => { navigate({ id: 'endingList' }); },
    onGallery: (type: 'cg' | 'music', label: string) => { navigate({ id: 'gallery', type, labelName: label }); },
  };

  // game screen callbacks — onSave/onLoad/onSettings/onEndings 会导航到对应画面
  // 并且这些画面的 onClose 会调用 goBack（回到游戏）
  const fromGame = {
    onTitle: goTitle,
    onSave: (back: () => void) => { prevRef.current = 'game'; setScreen({ id: 'save' }); },
    onLoad: (back: () => void) => { prevRef.current = 'game'; setScreen({ id: 'load' }); },
    onSettings: (back: () => void) => { prevRef.current = 'game'; setScreen({ id: 'settings' }); },
    onEndings: (back: () => void) => { prevRef.current = 'game'; setScreen({ id: 'endingList' }); },
  };

  // 存档/读档/设置/结局 —— 关闭时回到上一个画面
  const closeToPrev = useCallback(() => {
    setScreen(prevRef.current === 'game' ? { id: 'game' } : { id: 'title' });
  }, []);

  switch (screen.id) {
    case 'title':
      return <TitleScreen {...fromTitle} />;
    case 'game':
      return <GameScreen {...fromGame} startLabel={screen.startLabel} />;
    case 'gallery':
      return <GalleryScreen type={screen.type} labelName={screen.labelName} onClose={closeToPrev} />;
    case 'save':
      return <SaveLoadScreen mode="save" onClose={closeToPrev} onSave={async (slot) => {
        await saveStore.save(slot, gameStore.state, gameStore.currentLine, '存档');
        closeToPrev();
      }} />;
    case 'load':
      return <SaveLoadScreen mode="load" onClose={closeToPrev} onLoad={async (slot) => {
        gameStore.deserializeState(JSON.stringify(slot.gameState));
        gameStore.setCurrentLine(slot.currentLine);
        setScreen({ id: 'game' });
      }} />;
    case 'settings':
      return <SettingsScreen onClose={closeToPrev} />;
    case 'ending':
      return <EndingScreen endingName={screen.name} onTitle={goTitle} />;
    case 'endingList':
      return <EndingListScreen onClose={closeToPrev} />;
  }
};

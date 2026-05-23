// ========================================
// GameScreen — 极简重写：只做对的，不做花的
// ========================================

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import { useSaveStore } from '../store/saveStore';
import { useTheme } from '../hooks/useTheme';
import { parseScript, parseLabels, scanEndings } from '../engine/parser';
import { executeLine, handleChoice, interpolate } from '../engine/interpreter';
import type { PGNLine, InterpreterAction, ChoiceOption, DialogueEntry, CommandLine } from '../engine/types';
import { DialogueBox } from '../components/DialogueBox';
import { GameMenu } from '../components/GameMenu';
import { InputModal } from '../components/InputModal';
import { DialogueHistory } from '../components/DialogueHistory';
import { DebugTerminal } from '../components/DebugTerminal';
import { BgLayer, CharLayer, CgOverlay } from '../components/GameLayers';

interface Props {
  onTitle: () => void;
  onSave: (returnToGame: () => void) => void;
  onLoad: (returnToGame: () => void) => void;
  onSettings: (returnToGame: () => void) => void;
  onEndings: (returnToGame: () => void) => void;
  startLabel?: string;
}

export const GameScreen: React.FC<Props> = ({ onTitle, onSave, onLoad, onSettings, onEndings, startLabel }) => {
  const theme = useTheme();
  const gs = useGameStore();
  const ss = useSaveStore();

  const [lines, setLines] = useState<PGNLine[]>([]);
  const [labels, setLabels] = useState<Map<string, number>>(new Map());
  const [ready, setReady] = useState(false);

  const [say, setSay] = useState<{ text: string; name?: string; isNarrate: boolean; color?: string } | null>(null);
  const [choices, setChoices] = useState<ChoiceOption[] | null>(null);
  const [menu, setMenu] = useState(false);
  const [input, setInput] = useState<{ prompt: string; variable: string } | null>(null);
  const [hist, setHist] = useState(false);
  const [debug, setDebug] = useState(false);
  const [history, setHistory] = useState<DialogueEntry[]>([]);

  const [bg, setBg] = useState('');
  const [bgFade, setBgFade] = useState<number>();
  const [cg, setCg] = useState<string | null>(null);
  const [chars, setChars] = useState<Map<string, { image: string; position: string; layer: number }>>(new Map());

  const pendingRef = useRef<CommandLine | null>(null);

  // === 加载 ===
  useEffect(() => {
    fetch('/game.pgn').then(r => r.text()).then(script => {
      gs.setScriptLines(script.split(/\r?\n/));
      const parsed = parseScript(script);
      setLines(parsed);
      const lbls = parseLabels(parsed);
      setLabels(lbls);
      scanEndings(parsed).forEach(e => gs.registerEnding(e));
      const start = (startLabel && lbls.has(startLabel)) ? lbls.get(startLabel)! : (lbls.get('START') ?? 0);
      gs.setCurrentLine(start);
      gs.setRunning(true);
      setReady(true);
    }).catch(e => console.error(e));
    return () => gs.setRunning(false);
  }, []);

  // === 返回游戏的回调（给菜单用）===
  const backToGame = useCallback(() => {
    setMenu(false);
    setInput(null);
    setHist(false);
    setDebug(false);
  }, []);

  // === 处理结果 ===
  const handleResult = useCallback((r: InterpreterAction) => {
    switch (r.type) {
      case 'next': gs.setCurrentLine(gs.currentLine + 1); break;
      case 'jump': gs.setCurrentLine(r.target); break;
      case 'end': gs.setRunning(false); onTitle(); break;
      case 'endname': gs.setCurrentLine(gs.currentLine + 1); break;
      case 'wait_choice': setChoices(r.options); break;
      case 'wait_input': setInput({ prompt: r.prompt, variable: r.variable }); break;
      case 'show_cg': setCg(r.file); gs.setCurrentLine(gs.currentLine + 1); break;
      case 'error': console.error(r.message); gs.setCurrentLine(gs.currentLine + 1); break;
      default: gs.setCurrentLine(gs.currentLine + 1);
    }
  }, [gs, onTitle]);

  // === 执行命令 ===
  const execCmd = useCallback((cmd: CommandLine) => {
    setSay(null); setChoices(null); pendingRef.current = null;
    const r = executeLine(cmd, gs.state, labels, gs.currentLine,
      (n, v) => gs.setVar(n, v), (n, v) => gs.setStringVar(n, v),
      n => gs.addEnding(n), f => gs.unlockCG(f), f => gs.unlockBGM(f),
      c => gs.recordChoice(c));
    handleResult(r);
  }, [gs, labels, handleResult]);

  // === 步进 ===
  const step = useCallback(() => {
    const idx = gs.currentLine;
    if (idx >= lines.length) { gs.setRunning(false); return; }
    const line = lines[idx];
    if (!line || line.kind === 'blank' || line.kind === 'comment' || line.kind === 'label') {
      gs.setCurrentLine(idx + 1);
      return;
    }
    if (line.kind !== 'command') { gs.setCurrentLine(idx + 1); return; }
    if (line.cmd === 'say' || line.cmd === 'narrate') {
      const text = interpolate(line.cmd === 'say' ? (line as { text: string }).text : (line as { text: string }).text, gs.state);
      setSay({
        text,
        name: line.cmd === 'say' ? (line as { name?: string }).name : undefined,
        isNarrate: line.cmd === 'narrate',
        color: (line as { color?: string }).color,
      });
      pendingRef.current = line;
      return;
    }
    execCmd(line);
  }, [gs, lines, execCmd]);

  // === 驱动：currentLine 变化 → 自动步进 ===
  useEffect(() => {
    if (!ready || !gs.isRunning) return;
    if (menu || input || hist || debug) return;
    if (say || choices) return;  // ← 关键：正在展示对话或选择，不步进
    step();
  }, [gs.currentLine, ready, gs.isRunning, menu, input, hist, debug, say, choices, step]);

  // === bg / char 副作用 ===
  useEffect(() => {
    const i = gs.currentLine;
    if (i < lines.length && lines[i]?.kind === 'command') {
      const c = lines[i] as CommandLine;
      if (c.cmd === 'bg') { setBg((c as { image: string }).image); setBgFade((c as { fade?: number }).fade); }
    }
  }, [gs.currentLine, lines]);
  useEffect(() => {
    const i = gs.currentLine;
    if (i < lines.length && lines[i]?.kind === 'command') {
      const c = lines[i] as CommandLine;
      if (c.cmd === 'char') {
        const cc = c as { action: string; name: string; image?: string; at?: string; to?: string; layer?: number };
        setChars(prev => {
          const n = new Map(prev);
          if (cc.action === 'show' && cc.image) n.set(cc.name, { image: cc.image, position: cc.at || 'center', layer: cc.layer || 1 });
          else if (cc.action === 'hide') n.delete(cc.name);
          else if (cc.action === 'move' && cc.to) { const e = n.get(cc.name); if (e) n.set(cc.name, { ...e, position: cc.to }); }
          return n;
        });
      }
    }
  }, [gs.currentLine, lines]);

  // === 用户操作 ===
  const onSayDone = useCallback(() => {
    if (!say) return;
    setHistory(prev => {
      const n = [...prev, { text: say.text, name: say.name, isNarrate: say.isNarrate, color: say.color }];
      return n.length > 100 ? n.slice(-100) : n;
    });
    if (pendingRef.current) execCmd(pendingRef.current);
  }, [say, execCmd]);

  const onChoicePick = useCallback((i: number) => {
    if (!choices || i < 0 || i >= choices.length) return;
    const o = choices[i];
    gs.recordChoice(o.text);
    setHistory(prev => {
      const n = [...prev, { text: `→ ${o.text}`, isNarrate: true, color: '#ffdd55' }];
      return n.length > 100 ? n.slice(-100) : n;
    });
    const r = handleChoice(choices, i, labels, gs.currentLine, c => gs.recordChoice(c));
    setChoices(null);
    if (r.type === 'jump') gs.setCurrentLine(r.target);
    else gs.setCurrentLine(gs.currentLine + 1);
  }, [choices, labels, gs]);

  // === 快捷键 ===
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (input || debug) return;
      if (e.key === 'Escape') { setMenu(v => !v); return; }
      if (e.key === 'F5') { e.preventDefault(); ss.save(0, gs.state, gs.currentLine, say?.text?.slice(0, 30) || ''); return; }
      if (e.key === 'F9') { e.preventDefault(); ss.load(0).then(d => { if (d) { gs.deserializeState(JSON.stringify(d.gameState)); gs.setCurrentLine(d.currentLine); setSay(null); setChoices(null); setMenu(false); } }); return; }
      if (e.key === 'F12') { e.preventDefault(); setDebug(v => !v); return; }
      if (e.key === 'Backspace') { e.preventDefault(); setHist(v => !v); return; }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [input, debug, ss, gs, say]);

  if (!theme) return null;

  return (
    <div className="screen" onClick={() => { if (say && !choices) onSayDone(); }}>
      {bg ? <BgLayer src={bg} fade={bgFade} /> : (
        theme.titleScreen.background
          ? <img src={theme.titleScreen.background} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} alt="" />
          : <div style={{ position: 'absolute', inset: 0, background: '#0a0a0a' }} />
      )}
      <CharLayer chars={Array.from(chars.entries()).map(([n, d]) => ({ name: n, image: d.image, position: d.position, layer: d.layer, opacity: 1 }))} positions={theme.charPositions} />
      {say && !choices && <DialogueBox text={say.text} name={say.name} isNarrate={say.isNarrate} color={say.color} onDone={onSayDone} />}
      {choices && <DialogueBox text="" isNarrate={false} onDone={() => {}} choices={choices} onChoice={onChoicePick} />}

      {/* 工具栏 */}
      {!menu && (
        <div style={{ position: 'absolute', top: '20px', right: '28px', display: 'flex', gap: '6px', zIndex: 101 }}>
          {[
            ['菜单', () => setMenu(true)],
            ['快存', () => ss.save(0, gs.state, gs.currentLine, say?.text?.slice(0, 30) || '')],
            ['快读', async () => { const d = await ss.load(0); if (d) { gs.deserializeState(JSON.stringify(d.gameState)); gs.setCurrentLine(d.currentLine); setSay(null); setChoices(null); } }],
            ['历史', () => setHist(true)],
          ].map(([label, fn]) => (
            <button key={label} onClick={fn as () => void} style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', padding: '4px 10px', borderRadius: '4px', transition: 'color 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.color = '#fff'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
            >{label}</button>
          ))}
        </div>
      )}

      <CgOverlay src={cg} fade={theme.transitions?.cgFade || 300} onClose={() => setCg(null)} />
      {menu && <GameMenu onClose={() => setMenu(false)} onSave={() => { setMenu(false); onSave(backToGame); }} onLoad={() => { setMenu(false); onLoad(backToGame); }} onSettings={() => { setMenu(false); onSettings(backToGame); }} onTitle={onTitle} onEndings={() => { setMenu(false); onEndings(backToGame); }} />}
      {input && <InputModal prompt={input.prompt} onConfirm={v => { gs.setStringVar(input.variable, v); setInput(null); gs.setCurrentLine(gs.currentLine + 1); }} onCancel={() => { setInput(null); gs.setCurrentLine(gs.currentLine + 1); }} />}
      {hist && <DialogueHistory entries={history} onClose={() => setHist(false)} />}
      {debug && <DebugTerminal onClose={() => setDebug(false)} onGoto={line => { gs.setCurrentLine(line); setDebug(false); setSay(null); setChoices(null); }} />}
    </div>
  );
};

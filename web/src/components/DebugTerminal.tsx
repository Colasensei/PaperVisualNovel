// ========================================
// DebugTerminal — F12 调试终端
// ========================================

import React, { useState, useRef, useEffect } from 'react';
import { GlassOverlay } from './GlassOverlay';
import { useGameStore } from '../store/gameStore';

interface DebugTerminalProps {
  onClose: () => void;
  onGoto: (line: number) => void;
}

export const DebugTerminal: React.FC<DebugTerminalProps> = ({ onClose, onGoto }) => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState<string[]>(['调试终端 — 输入 help 查看命令']);
  const inputRef = useRef<HTMLInputElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const gameStore = useGameStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [output]);

  const addOutput = (line: string) => {
    setOutput((prev) => [...prev, line]);
  };

  const handleCommand = (cmd: string) => {
    addOutput(`> ${cmd}`);
    const parts = cmd.trim().split(/\s+/);
    const action = parts[0]?.toLowerCase();

    switch (action) {
      case 'help':
        addOutput('  vars      — 查看所有变量');
        addOutput('  set <k> <v> — 设置变量');
        addOutput('  history   — 选择历史');
        addOutput('  endings   — 结局收集');
        addOutput('  cg        — CG 解锁列表');
        addOutput('  info      — 当前游戏信息');
        addOutput('  goto <n>  — 跳转到行');
        addOutput('  exit      — 退出调试');
        break;

      case 'vars': {
        const vars = gameStore.state.variables;
        const svars = gameStore.state.stringVars;
        addOutput('  --- 整数变量 ---');
        if (Object.keys(vars).length === 0) addOutput('  (无)');
        for (const [k, v] of Object.entries(vars)) {
          addOutput(`  ${k} = ${v}`);
        }
        addOutput('  --- 字符串变量 ---');
        if (Object.keys(svars).length === 0) addOutput('  (无)');
        for (const [k, v] of Object.entries(svars)) {
          addOutput(`  ${k} = "${v}"`);
        }
        break;
      }

      case 'set':
        if (parts.length >= 3) {
          const v = parseInt(parts[2]);
          if (!isNaN(v)) {
            gameStore.setVar(parts[1], v);
            addOutput(`  ${parts[1]} = ${v}`);
          } else {
            addOutput('  错误：值必须是数字');
          }
        } else {
          addOutput('  用法：set <变量名> <数值>');
        }
        break;

      case 'history':
        addOutput('  --- 选择历史 ---');
        if (gameStore.state.choiceHistory.length === 0) addOutput('  (无)');
        gameStore.state.choiceHistory.forEach((h, i) => {
          addOutput(`  ${i + 1}. ${h}`);
        });
        break;

      case 'endings':
        addOutput('  --- 结局收集 ---');
        addOutput(`  已收集: ${gameStore.state.collectedEndings.length}/${gameStore.state.allEndings.length}`);
        gameStore.state.allEndings.forEach((e) => {
          const collected = gameStore.state.collectedEndings.includes(e);
          addOutput(`  ${collected ? '✅' : '⬜'} ${e}`);
        });
        break;

      case 'cg':
        addOutput('  --- CG 解锁 ---');
        addOutput(`  已解锁: ${gameStore.state.unlockedCGs.length}`);
        gameStore.state.unlockedCGs.forEach((cg) => {
          addOutput(`  ✅ ${cg}`);
        });
        break;

      case 'info':
        addOutput(`  当前行: ${gameStore.currentLine + 1}`);
        addOutput(`  总行数: ${gameStore.scriptLines.length}`);
        addOutput(`  整数变量: ${Object.keys(gameStore.state.variables).length}`);
        addOutput(`  字符串变量: ${Object.keys(gameStore.state.stringVars).length}`);
        break;

      case 'goto':
        if (parts.length >= 2) {
          const line = parseInt(parts[1]);
          if (!isNaN(line) && line > 0) {
            onGoto(line - 1);
            addOutput(`  跳转到第 ${line} 行`);
          } else {
            addOutput('  错误：行号必须是正整数');
          }
        } else {
          addOutput('  用法：goto <行号>');
        }
        break;

      case 'exit':
      case 'quit':
        onClose();
        return;

      default:
        addOutput(`  未知命令: ${action}（输入 help 查看帮助）`);
    }
  };

  return (
    <GlassOverlay
      variant="heavy"
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1100,
        padding: '20px',
        fontFamily: 'Consolas, monospace',
        fontSize: '14px',
      }}
    >
      <div ref={outputRef} style={{
        flex: 1,
        overflowY: 'auto',
        whiteSpace: 'pre-wrap',
        color: '#55cc88',
        marginBottom: '12px',
      }}>
        {output.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '8px' }}>
        <span style={{ color: '#ffdd55' }}>{'>'}</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              handleCommand(input);
              setInput('');
            } else if (e.key === 'Escape') {
              onClose();
            }
          }}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#e0e0e0',
            fontFamily: 'inherit',
            fontSize: 'inherit',
          }}
        />
      </div>
    </GlassOverlay>
  );
};

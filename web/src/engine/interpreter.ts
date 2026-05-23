// ========================================
// PGN 解释器 — 游戏主循环
// 逐步执行 PGN 脚本，返回 UI 需要执行的动作
// ========================================

import type { PGNLine, CommandLine, InterpreterAction, GameState, ChoiceOption } from './types';
import { evaluateCondition } from './condition';

/** 变量插值：替换 ${var} 为实际值 */
export function interpolate(text: string, state: GameState): string {
  return text.replace(/\$\{(\w+)\}/g, (_match, varName) => {
    // 优先查字符串变量
    if (state.stringVars[varName] !== undefined) {
      return state.stringVars[varName];
    }
    // 再查整数变量
    if (state.variables[varName] !== undefined) {
      return String(state.variables[varName]);
    }
    return `\${${varName}}`;
  });
}

/** 解析跳转目标（标签名或数字行号） */
export function resolveJump(
  target: string,
  labels: Map<string, number>,
  currentLine: number
): number {
  // 去除末尾冒号
  const clean = target.endsWith(':') ? target.slice(0, -1) : target;

  // 尝试作为数字行号（1-based → 0-based）
  const num = parseInt(clean);
  if (!isNaN(num) && num > 0) {
    return num - 1;
  }

  // 作为标签查找
  const labelLine = labels.get(clean);
  if (labelLine !== undefined) {
    return labelLine;
  }

  console.warn(`[Interpreter] 无法解析跳转目标: ${target}`);
  return currentLine + 1; // 跳到下一行作为回退
}

/**
 * 执行单行 PGN
 * @returns InterpreterAction 指示 UI 需要做什么
 */
export function executeLine(
  line: PGNLine,
  state: GameState,
  labels: Map<string, number>,
  currentLine: number,
  onVarChange: (name: string, value: number) => void,
  onStringVarChange: (name: string, value: string) => void,
  onEndingAdd: (name: string) => void,
  onCGUnlock: (file: string) => void,
  onBGMUnlock: (file: string) => void,
  onChoiceRecord: (choice: string) => void,
): InterpreterAction {
  // 标签、注释、空行 → 直接进入下一行
  if (line.kind === 'label' || line.kind === 'comment' || line.kind === 'blank') {
    return { type: 'next' };
  }

  if (line.kind !== 'command') {
    return { type: 'next' };
  }

  const cmd = line as CommandLine;

  switch (cmd.cmd) {
    // ---- 文本 ----
    case 'say': {
      const text = interpolate(cmd.text, state);
      return { type: 'wait_user' };
      // 实际文本显示和 typing 由 GameScreen 处理
      // 这里只标记需要等待用户交互
    }

    case 'narrate': {
      const text = interpolate(cmd.text, state);
      return { type: 'wait_user' };
    }

    // ---- 选择 ----
    case 'choose':
      return {
        type: 'wait_choice',
        options: cmd.options,
      };

    // ---- 流程控制 ----
    case 'if': {
      const result = evaluateCondition(cmd.condition, state);
      if (result) {
        const target = resolveJump(cmd.target, labels, currentLine);
        return { type: 'jump', target };
      }
      return { type: 'next' };
    }

    case 'jump': {
      const target = resolveJump(cmd.target, labels, currentLine);
      return { type: 'jump', target };
    }

    // ---- 变量 ----
    case 'set': {
      const current = state.variables[cmd.variable] ?? 0;
      let newValue: number;
      switch (cmd.operator) {
        case '=': newValue = cmd.value; break;
        case '+=': newValue = current + cmd.value; break;
        case '-=': newValue = current - cmd.value; break;
        case '*=': newValue = current * cmd.value; break;
        case '/=': newValue = cmd.value !== 0 ? Math.floor(current / cmd.value) : current; break;
        default: newValue = cmd.value;
      }
      onVarChange(cmd.variable, newValue);
      return { type: 'next' };
    }

    case 'random': {
      const value = Math.floor(Math.random() * (cmd.max - cmd.min + 1)) + cmd.min;
      onVarChange(cmd.variable, value);
      return { type: 'next' };
    }

    case 'input':
      return {
        type: 'wait_input',
        prompt: cmd.prompt,
        variable: cmd.variable,
      };

    // ---- 背景 ----
    case 'bg':
      // 背景切换由 GameScreen 处理
      return { type: 'next' };

    // ---- 立绘 ----
    case 'char':
      // 立绘由 GameScreen 处理
      return { type: 'next' };

    // ---- 音频 ----
    case 'bgm': {
      if (cmd.action === 'play') {
        onBGMUnlock(cmd.file);
      }
      return { type: 'next' };
    }
    case 'sfx':
      return { type: 'next' };

    // ---- CG ----
    case 'show': {
      onCGUnlock(cmd.file);
      return {
        type: 'show_cg',
        file: cmd.file,
        name: cmd.name,
      };
    }

    // ---- 结局 ----
    case 'endname': {
      onEndingAdd(cmd.name);
      return { type: 'endname', name: cmd.name };
    }

    case 'end':
      return { type: 'end' };

    // ---- 其他 ----
    case 'cls':
      // Web 中无需清屏，NOP
      return { type: 'next' };

    case 'style':
      // 运行时样式由 GameScreen 处理
      return { type: 'next' };

    default:
      return { type: 'next' };
  }
}

/** 处理选择分支的结果 */
export function handleChoice(
  options: ChoiceOption[],
  selectedIndex: number,
  labels: Map<string, number>,
  currentLine: number,
  onChoiceRecord: (choice: string) => void
): InterpreterAction {
  if (selectedIndex < 0 || selectedIndex >= options.length) {
    return { type: 'next' };
  }

  const option = options[selectedIndex];
  onChoiceRecord(option.text);
  const target = resolveJump(option.label, labels, currentLine);
  return { type: 'jump', target };
}

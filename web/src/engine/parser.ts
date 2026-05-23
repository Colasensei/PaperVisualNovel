// ========================================
// PGN 词法分析 & 语法解析器
// 将 game.pgn 文本解析为 PGNLine AST
// ========================================

import type { PGNLine, CommandLine, LabelLine, CommentLine, BlankLine, ChoiceOption, SayCommand, NarrateCommand, ChooseCommand, IfCommand, JumpCommand, SetCommand, RandomCommand, InputCommand, BgCommand, CharCommand, BgmCommand, SfxCommand, ShowCommand, EndCommand, EndnameCommand, ClsCommand, StyleCommand } from './types';

// ---- 工具函数 ----

/** 去除首尾空白 */
function trim(s: string): string {
  return s.trim();
}

/** 是否为空白行 */
function isBlank(line: string): boolean {
  return trim(line) === '';
}

/** 是否为注释行 */
function isComment(line: string): boolean {
  const t = trim(line);
  return t.startsWith('#') || t.startsWith('//');
}

/** 是否为标签行（xxx: 格式，可选 @type 注解） */
function isLabel(line: string): boolean {
  const t = trim(line);
  // 匹配 @xxx 注解行（后面跟标签）
  // 或者直接匹配 xxx: 格式
  return /^(@\S+\s+)?[a-zA-Z_]\w*\s*:/.test(t);
}

/** 是否为命令注解行（@type 独占一行，下一行是标签） */
function isAnnotation(line: string): boolean {
  return /^@\S+$/.test(trim(line));
}

/** 解析带引号的字符串，处理转义 */
function parseQuotedString(input: string, startIndex: number): { text: string; endIndex: number } {
  const quote = input[startIndex];
  let result = '';
  let i = startIndex + 1;
  while (i < input.length) {
    if (input[i] === '\\' && i + 1 < input.length) {
      const next = input[i + 1];
      switch (next) {
        case '"': result += '"'; break;
        case '\\': result += '\\'; break;
        case 'n': result += '\n'; break;
        case 't': result += '\t'; break;
        case 'r': result += '\r'; break;
        default: result += next;
      }
      i += 2;
    } else if (input[i] === quote) {
      return { text: result, endIndex: i + 1 };
    } else {
      result += input[i];
      i++;
    }
  }
  return { text: result, endIndex: i };
}

/** 将输入行拆分为 token 列表 */
function tokenize(line: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < line.length) {
    // 跳过空白
    if (line[i] === ' ' || line[i] === '\t') {
      i++;
      continue;
    }
    // 引号字符串
    if (line[i] === '"' || line[i] === '\'') {
      const { text } = parseQuotedString(line, i);
      tokens.push(text);
      // 找到闭合引号位置
      const quote = line[i];
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\') { j += 2; continue; }
        if (line[j] === quote) { break; }
        j++;
      }
      i = j + 1;
    } else {
      // 普通 token
      let start = i;
      while (i < line.length && line[i] !== ' ' && line[i] !== '\t') { i++; }
      tokens.push(line.substring(start, i));
    }
  }
  return tokens;
}

/** 从 token 列表中提取命名参数（key=value 格式） */
function extractNamedParam(tokens: string[], key: string): string | undefined {
  const prefix = key + '=';
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i].startsWith(prefix)) {
      const value = tokens[i].substring(prefix.length);
      tokens.splice(i, 1);
      return value;
    }
  }
  return undefined;
}

// ---- 颜色解析 ----

const COLOR_NAMES: Record<string, string> = {
  'black': '#888888',
  'blue': '#5599ff',
  'green': '#55cc88',
  'aqua': '#55cccc',
  'red': '#ff5555',
  'purple': '#cc88ff',
  'yellow': '#ffdd55',
  'white': '#e0e0e0',
  'gray': '#8888a0',
};

function parseColor(token: string): string | undefined {
  if (/^#[0-9a-fA-F]{3,8}$/.test(token)) {
    return token.toLowerCase();
  }
  const lower = token.toLowerCase();
  if (COLOR_NAMES[lower]) {
    return COLOR_NAMES[lower];
  }
  return undefined;
}

function parseSpeed(token: string): number | undefined {
  const n = parseFloat(token);
  return isNaN(n) ? undefined : n;
}

// ---- 命令解析 ----

function parseSay(tokens: string[]): SayCommand | null {
  if (tokens.length < 1) return null;
  const text = tokens[0];
  const rest = tokens.slice(1);

  const name = extractNamedParam(rest, 'name');
  const style = extractNamedParam(rest, 'style');

  let speed: number | undefined;
  let color: string | undefined;

  for (const t of rest) {
    const c = parseColor(t);
    if (c) { color = c; continue; }
    const s = parseSpeed(t);
    if (s !== undefined) { speed = s; continue; }
  }

  return {
    kind: 'command', cmd: 'say', text,
    name, speed, color, style,
  };
}

function parseNarrate(tokens: string[]): NarrateCommand | null {
  if (tokens.length < 1) return null;
  const text = tokens[0];
  const rest = tokens.slice(1);

  const style = extractNamedParam(rest, 'style');

  let speed: number | undefined;
  let color: string | undefined;

  for (const t of rest) {
    const c = parseColor(t);
    if (c) { color = c; continue; }
    const s = parseSpeed(t);
    if (s !== undefined) { speed = s; continue; }
  }

  return {
    kind: 'command', cmd: 'narrate', text,
    speed, color, style,
  };
}

function parseChoose(tokens: string[]): ChooseCommand | null {
  if (tokens.length < 2) return null;
  const count = parseInt(tokens[0]);
  if (isNaN(count)) return null;

  const options: ChoiceOption[] = [];
  for (const token of tokens.slice(1)) {
    const colonIdx = token.indexOf(':');
    if (colonIdx > 0) {
      options.push({
        label: token.substring(0, colonIdx),
        text: token.substring(colonIdx + 1),
      });
    }
  }

  return { kind: 'command', cmd: 'choose', count, options };
}

function parseIf(tokens: string[]): IfCommand | null {
  if (tokens.length < 2) return null;
  // 条件表达式在第一个到倒数第二个 token 之间，最后一个 token 是目标
  const target = tokens[tokens.length - 1];
  const condition = tokens.slice(0, -1).join(' ');
  return { kind: 'command', cmd: 'if', condition, target };
}

function parseJump(tokens: string[]): JumpCommand | null {
  if (tokens.length < 1) return null;
  // 去除末尾可选的冒号
  let target = tokens[0];
  if (target.endsWith(':')) target = target.slice(0, -1);
  return { kind: 'command', cmd: 'jump', target };
}

function parseSet(tokens: string[]): SetCommand | null {
  if (tokens.length < 3) return null;
  const variable = tokens[0];
  const operator = tokens[1] as SetCommand['operator'];
  const value = parseInt(tokens[2]);
  if (isNaN(value)) return null;
  if (!['=', '+=', '-=', '*=', '/='].includes(operator)) return null;
  return { kind: 'command', cmd: 'set', variable, operator, value };
}

function parseRandom(tokens: string[]): RandomCommand | null {
  if (tokens.length < 3) return null;
  const variable = tokens[0];
  const min = parseInt(tokens[1]);
  const max = parseInt(tokens[2]);
  if (isNaN(min) || isNaN(max)) return null;
  return { kind: 'command', cmd: 'random', variable, min, max };
}

function parseInput(tokens: string[]): InputCommand | null {
  if (tokens.length < 2) return null;
  const prompt = tokens[0];
  const variable = tokens[1];
  return { kind: 'command', cmd: 'input', prompt, variable };
}

function parseBg(tokens: string[]): BgCommand | null {
  if (tokens.length < 1) return null;
  const image = tokens[0];
  const fadeStr = extractNamedParam(tokens, 'fade');
  const fade = fadeStr ? parseInt(fadeStr) : undefined;
  return { kind: 'command', cmd: 'bg', image, fade };
}

function parseChar(tokens: string[]): CharCommand | null {
  if (tokens.length < 2) return null;
  const action = tokens[0] as CharCommand['action'];
  if (!['show', 'hide', 'move'].includes(action)) return null;

  const name = tokens[1];
  const image = tokens.length > 2 && !tokens[2].includes('=') ? tokens[2] : undefined;
  const at = extractNamedParam(tokens, 'at');
  const to = extractNamedParam(tokens, 'to');
  const layerStr = extractNamedParam(tokens, 'layer');
  const layer = layerStr ? parseInt(layerStr) : undefined;
  const fadeStr = extractNamedParam(tokens, 'fade');
  const fade = fadeStr ? parseInt(fadeStr) : undefined;
  const durStr = extractNamedParam(tokens, 'duration');
  const duration = durStr ? parseInt(durStr) : undefined;

  return { kind: 'command', cmd: 'char', action, name, image, at, to, layer, fade, duration };
}

function parseBgm(tokens: string[]): BgmCommand | null {
  if (tokens.length < 1) return null;
  const action = tokens[0];

  if (action === 'play') {
    const file = tokens.length > 1 ? tokens[1] : '';
    const fadeinStr = extractNamedParam(tokens, 'fadein');
    const fadein = fadeinStr ? parseInt(fadeinStr) : undefined;
    return { kind: 'command', cmd: 'bgm', action: 'play', file, fadein, loop: true, vol: 0.7 };
  }
  if (action === 'stop') {
    const fadeoutStr = extractNamedParam(tokens, 'fadeout');
    const fadeout = fadeoutStr ? parseInt(fadeoutStr) : undefined;
    return { kind: 'command', cmd: 'bgm', action: 'stop', fadeout };
  }
  if (action === 'pause') return { kind: 'command', cmd: 'bgm', action: 'pause' };
  if (action === 'resume') return { kind: 'command', cmd: 'bgm', action: 'resume' };
  if (action === 'list') return { kind: 'command', cmd: 'bgm', action: 'list' };

  return null;
}

function parseSfx(tokens: string[]): SfxCommand | null {
  if (tokens.length < 1) return null;
  return { kind: 'command', cmd: 'sfx', file: tokens[0] };
}

function parseShow(tokens: string[]): ShowCommand | null {
  if (tokens.length < 1) return null;
  const file = tokens[0];
  const name = extractNamedParam(tokens, 'name');
  const fadeStr = extractNamedParam(tokens, 'fade');
  const fade = fadeStr ? parseInt(fadeStr) : undefined;
  return { kind: 'command', cmd: 'show', file, name, fade };
}

function parseStyle(tokens: string[]): StyleCommand | null {
  if (tokens.length < 1) return null;
  const nameAndColon = tokens[0];
  const name = nameAndColon.endsWith(':') ? nameAndColon.slice(0, -1) : nameAndColon;

  const properties: Record<string, string> = {};
  for (const token of tokens.slice(1)) {
    const eqIdx = token.indexOf('=');
    if (eqIdx > 0) {
      properties[token.substring(0, eqIdx)] = token.substring(eqIdx + 1);
    }
  }

  return { kind: 'command', cmd: 'style', name, properties };
}

// ---- 主解析函数 ----

/** 解析单行 PGN */
function parseLine(line: string, lineIndex: number, pendingAnnotation: string | null): { parsed: PGNLine; annotation: string | null } {
  if (isBlank(line)) {
    return { parsed: { kind: 'blank' }, annotation: null };
  }
  if (isComment(line)) {
    return { parsed: { kind: 'comment', text: trim(line) }, annotation: null };
  }

  // 检查是否为注解行（@xxx 独占一行）
  if (isAnnotation(line)) {
    return { parsed: { kind: 'blank' }, annotation: trim(line) };
  }

  // 检查是否为标签行
  if (isLabel(line)) {
    const t = trim(line);
    const colonIdx = t.indexOf(':');
    const name = t.substring(0, colonIdx).trim();
    return {
      parsed: { kind: 'label', name, annotation: pendingAnnotation, lineIndex },
      annotation: null,
    };
  }

  // 命令解析
  const tokens = tokenize(line);
  if (tokens.length === 0) {
    return { parsed: { kind: 'blank' }, annotation: null };
  }

  const cmd = tokens[0].toLowerCase();
  const args = tokens.slice(1);
  let parsed: CommandLine | null = null;

  switch (cmd) {
    case 'say':
      parsed = parseSay(args);
      break;
    case 'narrate':
      parsed = parseNarrate(args);
      break;
    case 'sayvar':
      // 向后兼容：sayvar varname → say "${varname}"
      if (args.length >= 1) {
        parsed = { kind: 'command', cmd: 'say', text: `\${${args[0]}}` };
      }
      break;
    case 'choose':
      parsed = parseChoose(args);
      break;
    case 'if':
      parsed = parseIf(args);
      break;
    case 'jump':
      parsed = parseJump(args);
      break;
    case 'set':
      parsed = parseSet(args);
      break;
    case 'random':
      parsed = parseRandom(args);
      break;
    case 'input':
      parsed = parseInput(args);
      break;
    case 'bg':
      parsed = parseBg(args);
      break;
    case 'char':
      parsed = parseChar(args);
      break;
    case 'bgm':
      parsed = parseBgm(args);
      break;
    case 'sfx':
      parsed = parseSfx(args);
      break;
    case 'show':
      parsed = parseShow(args);
      break;
    case 'end':
      parsed = { kind: 'command', cmd: 'end' };
      break;
    case 'endname':
      parsed = args.length >= 1 ? { kind: 'command', cmd: 'endname', name: args[0] } : null;
      break;
    case 'cls':
    case 'clean':
      parsed = { kind: 'command', cmd: 'cls' };
      break;
    case 'style':
      parsed = parseStyle(args);
      break;
    case 'use':
    case 'plugin':
    case 'runplugin':
      // 插件系统已移除，忽略
      break;
    default:
      console.warn(`[PGN Parser] 未知命令: ${cmd} (第 ${lineIndex + 1} 行)`);
      break;
  }

  return {
    parsed: parsed || { kind: 'blank' },
    annotation: null,
  };
}

/** 解析完整 PGN 脚本 */
export function parseScript(script: string): PGNLine[] {
  const rawLines = script.split(/\r?\n/);
  const result: PGNLine[] = [];
  let pendingAnnotation: string | null = null;

  for (let i = 0; i < rawLines.length; i++) {
    const { parsed, annotation } = parseLine(rawLines[i], i, pendingAnnotation);
    pendingAnnotation = annotation;
    result.push(parsed);
  }

  return result;
}

/** 解析标签映射（标签名 → 行号） */
export function parseLabels(lines: PGNLine[]): Map<string, number> {
  const labels = new Map<string, number>();
  for (const line of lines) {
    if (line.kind === 'label') {
      labels.set(line.name, line.lineIndex);
    }
  }
  return labels;
}

/** 获取所有特殊标签（带 @type 注解的） */
export function getAnnotatedLabels(lines: PGNLine[]): Map<string, { name: string; annotation: string; lineIndex: number }> {
  const result = new Map<string, { name: string; annotation: string; lineIndex: number }>();
  for (const line of lines) {
    if (line.kind === 'label' && line.annotation) {
      result.set(line.annotation, { name: line.name, annotation: line.annotation, lineIndex: line.lineIndex });
    }
  }
  return result;
}

/** 获取所有同类型注解的标签列表 */
export function getLabelsByAnnotation(lines: PGNLine[], annotation: string): { name: string; lineIndex: number }[] {
  const result: { name: string; lineIndex: number }[] = [];
  for (const line of lines) {
    if (line.kind === 'label' && line.annotation === annotation) {
      result.push({ name: line.name, lineIndex: line.lineIndex });
    }
  }
  return result;
}

/** 扫描脚本中所有 show cg/xxx.jpg name="..." 命令，建立 CG 注册表 */
export function scanCGRegistry(lines: PGNLine[]): { file: string; name?: string }[] {
  const registry: { file: string; name?: string }[] = [];
  for (const line of lines) {
    if (line.kind === 'command' && line.cmd === 'show') {
      registry.push({ file: line.file, name: line.name });
    }
  }
  return registry;
}

/** 扫描脚本中所有 endname 命令，建立结局列表 */
export function scanEndings(lines: PGNLine[]): string[] {
  const endings: string[] = [];
  for (const line of lines) {
    if (line.kind === 'command' && line.cmd === 'endname') {
      endings.push(line.name);
    }
  }
  return endings;
}

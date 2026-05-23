// ========================================
// PGN 条件表达式求值器
// 支持 == != < > <= >= && || 和括号
// ========================================

import type { GameState } from './types';

/** Token 类型 */
enum TokenType {
  VAR = 'VAR',
  NUMBER = 'NUMBER',
  STRING = 'STRING',
  OPERATOR = 'OPERATOR',
  PAREN_OPEN = 'PAREN_OPEN',
  PAREN_CLOSE = 'PAREN_CLOSE',
}

interface Token {
  type: TokenType;
  value: string;
}

/** 运算符优先级 */
const OP_PRIORITY: Record<string, number> = {
  '||': 1,
  '&&': 2,
  '==': 3,
  '!=': 3,
  '<': 4,
  '>': 4,
  '<=': 4,
  '>=': 4,
};

/** 词法分析 */
function tokenizeCondition(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];

    // 跳过空白
    if (ch === ' ' || ch === '\t') { i++; continue; }

    // 括号
    if (ch === '(') { tokens.push({ type: TokenType.PAREN_OPEN, value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: TokenType.PAREN_CLOSE, value: ')' }); i++; continue; }

    // 双字符运算符
    if (ch === '&' && expr[i + 1] === '&') { tokens.push({ type: TokenType.OPERATOR, value: '&&' }); i += 2; continue; }
    if (ch === '|' && expr[i + 1] === '|') { tokens.push({ type: TokenType.OPERATOR, value: '||' }); i += 2; continue; }
    if (ch === '<' && expr[i + 1] === '=') { tokens.push({ type: TokenType.OPERATOR, value: '<=' }); i += 2; continue; }
    if (ch === '>' && expr[i + 1] === '=') { tokens.push({ type: TokenType.OPERATOR, value: '>=' }); i += 2; continue; }
    if (ch === '=' && expr[i + 1] === '=') { tokens.push({ type: TokenType.OPERATOR, value: '==' }); i += 2; continue; }
    if (ch === '!' && expr[i + 1] === '=') { tokens.push({ type: TokenType.OPERATOR, value: '!=' }); i += 2; continue; }

    // 单字符运算符
    if (ch === '<' || ch === '>') { tokens.push({ type: TokenType.OPERATOR, value: ch }); i++; continue; }

    // 数字
    if (ch >= '0' && ch <= '9' || ch === '-') {
      let num = '';
      if (ch === '-') { num += '-'; i++; }
      while (i < expr.length && expr[i] >= '0' && expr[i] <= '9') { num += expr[i]; i++; }
      tokens.push({ type: TokenType.NUMBER, value: num });
      continue;
    }

    // 标识符（变量名）
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) { ident += expr[i]; i++; }
      tokens.push({ type: TokenType.VAR, value: ident });
      continue;
    }

    // 未知字符，跳过
    i++;
  }
  return tokens;
}

/** 将变量解析为数值 */
function resolveVar(name: string, state: GameState): number {
  return state.variables[name] ?? 0;
}

/** 简单的双值比较 */
function compareValues(left: string, op: string, right: string, state: GameState): boolean {
  const lNum = parseFloat(left);
  const rNum = parseFloat(right);
  const lIsNum = !isNaN(lNum);
  const rIsNum = !isNaN(rNum);

  // 都是数字 → 数值比较
  if (lIsNum && rIsNum) {
    switch (op) {
      case '==': return lNum === rNum;
      case '!=': return lNum !== rNum;
      case '<': return lNum < rNum;
      case '>': return lNum > rNum;
      case '<=': return lNum <= rNum;
      case '>=': return lNum >= rNum;
    }
  }

  // 字符串比较
  switch (op) {
    case '==': return left === right;
    case '!=': return left !== right;
  }

  return false;
}

/**
 * 求值条件表达式
 * 使用简化版 Pratt 解析器
 */
export function evaluateCondition(expr: string, state: GameState): boolean {
  const tokens = tokenizeCondition(expr);
  if (tokens.length === 0) return false;

  let pos = 0;

  function peek(): Token | null {
    return pos < tokens.length ? tokens[pos] : null;
  }

  function consume(): Token {
    return tokens[pos++];
  }

  // 解析原子值（变量、数字、括号表达式）
  function parseAtom(): { value: string; isVar: boolean } {
    const token = peek();
    if (!token) throw new Error('意外的表达式结尾');

    if (token.type === TokenType.PAREN_OPEN) {
      consume(); // (
      const result = parseOr();
      const close = peek();
      if (close && close.type === TokenType.PAREN_CLOSE) {
        consume(); // )
        return { value: result ? '1' : '0', isVar: false };
      }
      throw new Error('缺少右括号 )');
    }

    if (token.type === TokenType.VAR) {
      consume();
      const val = resolveVar(token.value, state);
      return { value: String(val), isVar: true };
    }

    if (token.type === TokenType.NUMBER) {
      consume();
      return { value: token.value, isVar: false };
    }

    if (token.type === TokenType.STRING) {
      consume();
      return { value: token.value, isVar: false };
    }

    throw new Error(`意外的 token: ${token.value}`);
  }

  // 解析比较表达式
  function parseCompare(): boolean {
    const left = parseAtom();

    const opToken = peek();
    if (opToken && ['==', '!=', '<', '>', '<=', '>='].includes(opToken.value)) {
      consume();
      const right = parseAtom();
      return compareValues(left.value, opToken.value, right.value, state);
    }

    // 单独的变量 → 当作 truthy 判断
    if (left.isVar) {
      return parseInt(left.value) !== 0;
    }

    return left.value !== '0';
  }

  // 解析 AND（优先级最高）
  function parseAnd(): boolean {
    let result = parseCompare();
    while (peek() && peek()!.type === TokenType.OPERATOR && peek()!.value === '&&') {
      consume(); // &&
      const right = parseCompare();
      result = result && right;
    }
    return result;
  }

  // 解析 OR
  function parseOr(): boolean {
    let result = parseAnd();
    while (peek() && peek()!.type === TokenType.OPERATOR && peek()!.value === '||') {
      consume(); // ||
      const right = parseAnd();
      result = result || right;
    }
    return result;
  }

  return parseOr();
}

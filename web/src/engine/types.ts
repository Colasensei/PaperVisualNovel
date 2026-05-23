// ========================================
// PGN 引擎类型定义
// ========================================

/** 语句类型枚举 */
export type PGNLine =
  | LabelLine
  | CommandLine
  | CommentLine
  | BlankLine;

/** 标签行（可附带 @type 注解） */
export interface LabelLine {
  kind: 'label';
  /** 标签名（不含冒号） */
  name: string;
  /** @type 注解（如 gallery_cg、gallery_music），无注解则为 null */
  annotation: string | null;
  /** 行号（0-based） */
  lineIndex: number;
}

/** 注释行（# 或 // 开头） */
export interface CommentLine {
  kind: 'comment';
  text: string;
}

/** 空行 */
export interface BlankLine {
  kind: 'blank';
}

/** 所有命令的联合类型 */
export type CommandLine =
  | SayCommand
  | NarrateCommand
  | ChooseCommand
  | IfCommand
  | JumpCommand
  | SetCommand
  | RandomCommand
  | InputCommand
  | BgCommand
  | CharCommand
  | BgmCommand
  | SfxCommand
  | ShowCommand
  | EndCommand
  | EndnameCommand
  | ClsCommand
  | StyleCommand;

/** 命令基类 */
interface CommandBase {
  kind: 'command';
}

/** say — 对话文本 */
export interface SayCommand extends CommandBase {
  cmd: 'say';
  text: string;
  name?: string;          // 说话人（name=xxx）
  speed?: number;         // 打字机速度（秒/字），默认 0.5
  color?: string;         // 颜色（关键词或 #hex）
  style?: string;         // 引用 visual.json 中预定义的样式名
}

/** narrate — 旁白/叙述 */
export interface NarrateCommand extends CommandBase {
  cmd: 'narrate';
  text: string;
  speed?: number;
  color?: string;
  style?: string;
}

/** choose — 选择分支 */
export interface ChooseCommand extends CommandBase {
  cmd: 'choose';
  count: number;
  options: ChoiceOption[];
}

export interface ChoiceOption {
  label: string;   // 跳转目标标签名
  text: string;    // 显示的选项文本
}

/** if — 条件跳转 */
export interface IfCommand extends CommandBase {
  cmd: 'if';
  condition: string;  // 原始条件表达式字符串
  target: string;     // 跳转目标（标签名或行号）
}

/** jump — 无条件跳转 */
export interface JumpCommand extends CommandBase {
  cmd: 'jump';
  target: string;
}

/** set — 变量操作 */
export interface SetCommand extends CommandBase {
  cmd: 'set';
  variable: string;
  operator: '=' | '+=' | '-=' | '*=' | '/=';
  value: number;
}

/** random — 随机数 */
export interface RandomCommand extends CommandBase {
  cmd: 'random';
  variable: string;
  min: number;
  max: number;
}

/** input — 用户输入 */
export interface InputCommand extends CommandBase {
  cmd: 'input';
  prompt: string;
  variable: string;
}

/** bg — 背景控制 */
export interface BgCommand extends CommandBase {
  cmd: 'bg';
  image: string;
  fade?: number;        // 淡入时间（毫秒），覆盖 visual.json 默认值
}

/** char — 角色立绘 */
export interface CharCommand extends CommandBase {
  cmd: 'char';
  action: 'show' | 'hide' | 'move';
  name: string;
  image?: string;
  at?: string;          // left / center / right / 百分比
  to?: string;          // move 的目标位置
  layer?: number;
  fade?: number;
  duration?: number;
}

/** bgm — 背景音乐 */
export type BgmCommand = BgmPlayCommand | BgmStopCommand | BgmPauseCommand | BgmResumeCommand | BgmListCommand;

interface BgmPlayBase extends CommandBase { cmd: 'bgm'; action: 'play'; }
export interface BgmPlayCommand extends BgmPlayBase {
  action: 'play';
  file: string;
  fadein?: number;
  loop?: boolean;
  vol?: number;
}
export interface BgmStopCommand extends CommandBase {
  cmd: 'bgm'; action: 'stop';
  fadeout?: number;
}
export interface BgmPauseCommand extends CommandBase {
  cmd: 'bgm'; action: 'pause';
}
export interface BgmResumeCommand extends CommandBase {
  cmd: 'bgm'; action: 'resume';
}
export interface BgmListCommand extends CommandBase {
  cmd: 'bgm'; action: 'list';
}

/** sfx — 音效 */
export interface SfxCommand extends CommandBase {
  cmd: 'sfx';
  file: string;
}

/** show — 显示资源（CG / 图片） */
export interface ShowCommand extends CommandBase {
  cmd: 'show';
  file: string;
  name?: string;        // CG 名称（用于画廊）
  fade?: number;
}

/** end — 结束游戏 */
export interface EndCommand extends CommandBase {
  cmd: 'end';
}

/** endname — 记录结局 */
export interface EndnameCommand extends CommandBase {
  cmd: 'endname';
  name: string;
}

/** cls — 清屏（Web 中 NOP） */
export interface ClsCommand extends CommandBase {
  cmd: 'cls';
}

/** style — 定义运行时样式 */
export interface StyleCommand extends CommandBase {
  cmd: 'style';
  name: string;
  properties: Record<string, string>;
}

// ========================================
// 游戏状态
// ========================================

export interface GameState {
  variables: Record<string, number>;
  stringVars: Record<string, string>;
  choiceHistory: string[];
  collectedEndings: string[];
  allEndings: string[];
  unlockedCGs: string[];
  unlockedBGMs: string[];
}

// ========================================
// 解释器返回
// ========================================

export type InterpreterAction =
  | { type: 'next' }
  | { type: 'jump'; target: number }
  | { type: 'end' }
  | { type: 'endname'; name: string }
  | { type: 'save_and_exit' }
  | { type: 'exit' }
  | { type: 'wait_user' }       // 等待用户点击继续
  | { type: 'wait_choice'; options: ChoiceOption[] }  // 等待用户选择
  | { type: 'wait_input'; prompt: string; variable: string }  // 等待用户输入
  | { type: 'show_cg'; file: string; name?: string }  // 显示CG
  | { type: 'error'; message: string };

// ========================================
// 其他
// ========================================

export interface DialogueEntry {
  text: string;
  name?: string;
  isNarrate: boolean;
  color?: string;
}

export interface ThemeConfig {
  meta: { title: string; author: string; version?: string };
  titleScreen: TitleScreenConfig;
  dialogueBox: DialogueBoxConfig;
  choicePanel: ChoicePanelConfig;
  colors: Record<string, string>;
  transitions: TransitionConfig;
  charPositions: Record<string, string>;
  continueIndicator: IndicatorConfig;
  toolbar: ToolbarConfig;
  styles: Record<string, Record<string, string>>;
}

export interface TitleScreenConfig {
  background?: string;
  logo?: string;
  titleStyle?: Record<string, string>;
  subtitleStyle?: Record<string, string>;
  menuStyle?: Record<string, string>;
  buttonStyle?: Record<string, string>;
}

export interface DialogueBoxConfig {
  position?: string;
  glassBlur?: string;
  glassSaturation?: string;
  bgColor?: string;
  borderRadius?: string;
  padding?: string;
  marginBottom?: string;
  minHeight?: string;
  nameTag?: Record<string, string>;
  text?: Record<string, string>;
  narrateText?: Record<string, string>;
}

export interface ChoicePanelConfig {
  display?: string;
  buttonStyle?: Record<string, string>;
}

export interface TransitionConfig {
  bgFade?: number;
  cgFade?: number;
  charFade?: number;
}

export interface IndicatorConfig {
  type?: string;
  position?: string;
  animation?: string;
  color?: string;
  size?: string;
}

export interface ToolbarConfig {
  position?: string;
  items?: string[];
  buttonStyle?: Record<string, string>;
}

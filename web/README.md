# PaperVisualNovel Web

> 视觉小说 Galgame 引擎 — 基于 React + TypeScript

## 快速开始

```bash
npm install
npm run dev        # 开发模式 http://localhost:5173
npm run build      # 生产构建 → dist/
```

## 项目结构

```
web/
├── public/
│   ├── game.pgn       # 游戏剧本（你写的故事）
│   ├── visual.json    # 视觉主题（颜色、毛玻璃、布局）
│   └── archive/       # 资源文件
│       ├── bg/        # 背景图片
│       ├── char/      # 角色立绘
│       ├── bgm/       # 背景音乐
│       ├── sfx/       # 音效
│       ├── cg/        # CG 插图
│       └── video/     # 视频（含 opening.mp4 开场动画）
├── src/
│   ├── engine/        # PGN 脚本解析 & 解释器
│   ├── store/         # 游戏状态 & 存档
│   ├── screens/       # 画面组件
│   ├── components/    # UI 组件
│   └── hooks/         # 自定义 Hooks
└── android/           # Capacitor Android 项目
```

---

## 写剧本：game.pgn

PGN 是一种为视觉小说设计的简洁脚本语言。**一行一条命令**。

### 基础对话

```pgn
say "你好，世界！" 0.5 white
say "欢迎来到我的游戏" name=小明 0.8 yellow
narrate "这是一个普通的早晨..." 0.6 gray
```

**say** — 显示对话（name= 指定说话人，显示人名标签）  
**narrate** — 显示旁白（无说话人，居中斜体样式）

- 第 1 个参数：文本内容（双引号包裹，支持 `${变量}` 插值）
- 可选参数：`name=名字`（说话人）、速度（秒/字）、颜色（`red`/`#ff6600`）、`style=样式名`

### 变量与运算

```pgn
set score = 100          # 赋值
set score += 10           # 加法
set score -= 20           # 减法
set score *= 2            # 乘法
random dice 1 6           # 随机数（1~6）
input "你的名字：" name   # 玩家输入
say "你好，${name}！你的分数：${score}"
```

### 选择分支

```pgn
say "你要做什么？"
choose 2 STAY:留下来 LEAVE:离开

STAY:
    say "你选择留下来。"
    jump AFTER
LEAVE:
    say "你选择离开。"
    jump AFTER
AFTER:
    say "故事继续..."
```

### 条件判断

```pgn
if score >= 80 GOOD      # 分数≥80 → 跳转到 GOOD 标签
if hp <= 0 GAME_OVER     # 生命≤0 → 游戏结束
if flag == 1 && money >= 100 SHOP   # 多条件组合

GOOD:
    say "你做得很好！"
    jump CONTINUE
```

支持的运算符：`==` `!=` `<` `>` `<=` `>=` `&&` `||` `(` `)`

### 背景 & 立绘

```pgn
bg archive/bg/classroom.jpg               # 设置背景
bg archive/bg/night.jpg fade=800          # 淡入过渡（800ms）

char show 苏雨 archive/char/suyu.png at=left layer=1   # 显示立绘
char move 苏雨 to=center duration=500                   # 移动立绘
char hide 苏雨 fade=300                                  # 隐藏立绘
```

立绘位置：`left` / `center` / `right`（由 visual.json 的 charPositions 定义）

### 音乐 & 音效

```pgn
bgm play archive/bgm/theme.mp3 fadein=2000    # 播放BGM
bgm stop fadeout=1500                           # 停止BGM
sfx archive/sfx/door.wav                        # 播放音效
```

### CG 展示

```pgn
show archive/cg/scene01.jpg name="初遇" fade=500
```

CG 全屏显示，点击关闭。`name=` 用于画廊注册。

### 结局

```pgn
endname "真结局"    # 记录结局（不退出，继续执行）
end                  # 结束游戏，返回标题画面
```

### 跳转

```pgn
jump CHAPTER2        # 跳转到 CHAPTER2 标签
jump 50              # 跳转到第 50 行
```

### 样式

```pgn
style shout: color=#ff0000 size=28 bold=true    # 定义样式
say "啊啊啊！" style=shout                       # 使用样式
```

样式可在 visual.json 的 `styles` 段预定义，也可在 PGN 中动态创建。

---

## 画廊 & 音乐鉴赏（PGN 标签）

标签是 PGN 的一等公民。用 `@类型` 注解赋予标签特殊语义。

```pgn
@gallery_cg
CG_MAIN:
    show archive/cg/scene01.jpg name="初遇"
    show archive/cg/scene02.jpg name="告别"
    end

@gallery_music
MUSIC:
    bgm list
    end
```

引擎启动时自动扫描 PGN，发现所有 `@gallery_cg` / `@gallery_music` 标签，在标题画面生成对应按钮。

- 可以有 **N 个** `@gallery_cg` 标签（多个独立画廊）
- 画廊内 CG 自动检测解锁状态（已解锁显示 / 未解锁显示占位）
- `bgm list` 自动列出所有已解锁 BGM

---

## 配置视觉：visual.json

`visual.json` 是游戏的"CSS"——控制所有视觉呈现，与 PGN 剧本完全分离。

```jsonc
{
  "meta": { "title": "我的游戏", "author": "作者名" },
  "titleScreen": {
    "background": "archive/bg/title.png",   // 标题背景（可选）
    "logo": "archive/bg/logo.png",           // Logo 图片（可选）
    "titleStyle": { "fontSize": "48px", "color": "#ffffff" },
    "menuStyle": { "glassBlur": "20px" }
  },
  "dialogueBox": {
    "position": "bottom",                    // bottom / middle / top
    "glassBlur": "16px",
    "bgColor": "rgba(0,0,0,0.35)",
    "nameTag": { "fontSize": "14px", "color": "#ffdd55" },
    "text": { "fontSize": "20px", "color": "#e0e0e0" },
    "narrateText": { "color": "#c0c0c0", "fontStyle": "italic", "textAlign": "center" }
  },
  "choicePanel": { "display": "inline" },
  "colors": {
    "red": "#ff5555", "blue": "#5599ff", "white": "#e0e0e0"
  },
  "transitions": { "bgFade": 500, "cgFade": 300, "charFade": 300 },
  "charPositions": { "left": "15%", "center": "50%", "right": "85%" },
  "continueIndicator": { "type": "triangle", "animation": "blink" },
  "toolbar": { "items": ["menu", "auto", "quicksave", "quickload", "history"] },
  "styles": {
    "emphasis": { "color": "#ff5555", "fontWeight": "bold" }
  }
}
```

> **visual.json 不知道任何标签**——这是 PGN 的职责。标题画面的画廊按钮由引擎自动发现。

---

## 玩家操作

| 操作 | 键位 |
|------|------|
| 继续对话 / 跳过打字机 | 鼠标点击 / Enter |
| 打开游戏菜单 | Esc / 右上角「菜单」按钮 |
| 快速存档 | F5 / 工具栏「快存」 |
| 快速读档 | F9 / 工具栏「快读」 |
| 对话历史 | Backspace / 工具栏「历史」 |
| 自动模式 | A / 工具栏「自动」 |
| 调试终端 | F12 |

---

## 打包 APK（Capacitor）

```bash
npm run build                    # 构建到 dist/
npx cap sync                     # 同步到 Android 项目
npx cap open android             # 在 Android Studio 中打开
# Android Studio → Build → Build Bundle(s) / APK(s)
```

---

## 技术栈

- **React 18** + **TypeScript** — UI 框架
- **Vite** — 构建工具
- **Zustand** — 状态管理
- **Howler.js** — 音频播放
- **Dexie.js** — IndexedDB 存档
- **Capacitor** — Android APK 打包

---

> PaperVisualNovel — 让视觉小说，触手可及。
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

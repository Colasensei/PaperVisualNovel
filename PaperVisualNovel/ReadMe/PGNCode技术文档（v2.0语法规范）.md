# PGN v2.0 脚本语言语法规范

> PaperVisualNovel Web Edition — 跨平台视觉小说引擎  
> 版本：v2.0 | 更新：2026年5月

---

## 概述

**PGN** (PaperGraphic Novel) 是一种为视觉小说游戏设计的简洁脚本语言。v2.0 在保持原有标签流程控制的基础上，大幅增强了变量系统、样式系统、多媒体控制和图形图像能力。

### 核心设计原则

- 🏷️ **标签驱动流程** — 以标签 (`label:`) + `jump` 为核心的流程控制，永不改变
- 📝 **一行一命令** — 保持简洁可读
- 🔄 **完全向后兼容** — 所有 v1.x `.pgn` 脚本无需修改即可运行
- 🌐 **跨平台** — 浏览器原生运行，也可打包为 exe/apk

---

## 快速开始

### 文件结构

```
mygame/
├── mygame.pgn          # 主脚本
├── data.inf            # 结局数据（自动生成）
├── archive/            # 资源目录
│   ├── bg/             # 背景图片
│   ├── char/           # 角色立绘
│   ├── bgm/            # 背景音乐
│   ├── sfx/            # 音效
│   ├── cg/             # CG 插图
│   └── video/          # 视频
└── saves/              # 存档（自动生成）
```

### 基础脚本

```pgn
# 我的第一个视觉小说
START:
    say "你好，世界！" 0.5 blue
    say "欢迎来到 PaperVisualNovel v2.0" 0.8 white
    end
```

---

## 命令参考（完整）

### 📝 文本与对话

#### `say` — 显示文本

```pgn
# 基础语法
say "文本内容" [速度] [颜色]

# 变量插值
say "你的分数是：${score} 分"

# 样式引用（v2.0 新增）
say "重要！" style=emphasis

# 示例
say "你好"                              # 默认 0.5秒/字, 白色
say "紧急情况！" 0.2 red                # 快速红色
say "神秘信息..." 1.0 purple style=slow # 慢速紫色+自定义样式
```

**参数：**
| 参数 | 必需 | 说明 | 默认值 |
|------|------|------|--------|
| 文本 | 是 | 双引号包裹，支持 `${var}` 插值 | - |
| 速度 | 否 | 每字符显示时间（秒），0=瞬间 | 0.5 |
| 颜色 | 否 | 文本颜色 | white |
| style | 否 | v2.0: 引用预定义样式 | - |

#### `input` — 获取用户输入

```pgn
input "请输入你的名字：" player_name
say "你好，${player_name}！"
```

#### `sayvar` — 显示变量值（保留向后兼容）

```pgn
sayvar score 0.3 yellow
# 建议改用: say "${score}" 0.3 yellow
```

---

### 🔀 流程控制（标签基础）

#### `jump` — 无条件跳转

```pgn
jump chapter2      # 跳转到标签
jump 50            # 跳转到第50行
```

#### `if` — 条件跳转

```pgn
# 数值比较
if score >= 80 good_end
if hp <= 0 game_over

# 逻辑组合
if flag == 1 && money >= 100 secret_shop
if (a > 10 || b < 5) && c == 1 special

# v2.0: 字符串比较
if name == "林晓风" protagonist_route
if choice != "" valid_choice
```

**支持的运算符：** `==` `!=` `<` `>` `<=` `>=` `&&` `||` `(` `)`

#### `choose` — 分支选择

```pgn
choose 3 咖啡:喝咖啡 茶:喝茶 水:喝水

咖啡:
    say "你选择了咖啡！"
    jump after_choice
茶:
    say "你选择了茶！"
    jump after_choice
水:
    say "你选择了水！"
after_choice:
    say "继续..."
```

#### `switch` — 多分支（v2.0 新增）

```pgn
switch affection:
    case >= 100 jump love_ending
    case >= 50  jump friend_ending
    case >= 0   jump neutral_ending
    default     jump bad_ending
```

#### `menu` — 条件选择（v2.0 新增）

```pgn
menu:
    "去图书馆" -> library if energy >= 20
    "去训练场" -> training
    "秘密选项" -> secret   if flag_secret && level >= 10
```

#### `call` / `return` — 子程序（v2.0 新增）

```pgn
sub earthquake:
    bg shake duration=300
    sfx "rumble.wav"
    wait 500
    return

say "突然地震了！"
call earthquake
say "地震停了..."
```

#### `wait` — 等待

```pgn
wait 1000    # 等待 1 秒
```

#### `end` / `endname` — 结束游戏

```pgn
endname "真英雄结局"
end
```

---

### 📊 变量系统

#### `set` — 变量操作

```pgn
# 整数
set score = 100
set score += 10
set score -= 5
set score *= 2
set score /= 4

# v2.0: 变量间运算
set total = a + b
set result = score * multiplier + bonus

# v2.0: 字符串
set str name = "林晓风"
set str greeting = "你好, " + name
```

#### `random` — 随机数

```pgn
random dice 1 6       # 生成 1~6
random luck 0 100
```

#### v2.0 新增类型

```pgn
set int score = 100       # 显式整数
set float rate = 0.75     # 浮点数
set str name = "主角"     # 字符串
set bool flag = true      # 布尔值
```

---

### 🎨 样式系统（v2.0 新增）

#### `style` — 定义样式

```pgn
style emphasis:
    color = red
    size = 28
    speed = 0.3
    bold = true
    italic = true
    font = serif

style whisper:
    color = gray
    size = 16
    speed = 0.8
```

**样式属性：** `color` | `size` | `speed` | `font` | `bold` | `italic` | `underline`

---

### 🖼️ 媒体与图形（v2.0 新增）

#### `bg` — 背景控制

```pgn
bg "bg/classroom.jpg"                     # 设置背景
bg "bg/night.jpg" fade=1000               # 1秒淡入
bg "bg/city.jpg" dissolve duration=800    # 溶解过渡
bg color #1a1a2e                          # 纯色背景
bg black                                  # 黑屏
bg clear                                  # 清除背景
```

#### `char` — 角色立绘

```pgn
char show 苏雨 "char/suyu_smile.png" at=left
char show 主角 "char/protagonist.png" at=center
char show 陈曦 "char/chenxi_surprise.png" at=right
char move 苏雨 to=center duration=500
char hide 苏雨 fade=300
char effect 苏雨 shake                    # 抖动效果
```

#### `bgm` — 背景音乐

```pgn
bgm play "bgm/theme.mp3" loop fadein=2000 vol=0.7
bgm pause
bgm resume
bgm stop fadeout=1500
bgm vol 0.5
```

#### `sfx` — 音效

```pgn
sfx "sfx/door_open.wav"
sfx "sfx/footstep.wav" loop
sfx stop all
```

#### `video` — 视频（v2.0 新增）

```pgn
video "video/opening.mp4"
video "video/flashback.mp4" skipable
```

#### `show` — 显示文件（增强版）

```pgn
show "cg/scene_01.png"                          # 全屏CG
show "cg/illust.jpg" at=center size=50%         # 缩放定位
show "cg/photo.jpg" transition=fade duration=500 # 过渡效果
show gallery "cg/scene_01.png" name="初遇"      # 注册到CG画廊
show text "三天后..." overlay center duration=3000 # 覆盖文字
```

#### `scene` — 场景预设（v2.0 新增）

```pgn
scene morning_classroom:
    bg = "bg/classroom_day.jpg" fade=800
    bgm = "bgm/school_theme.mp3" vol=0.6
    char show 主角 "char/normal.png" center
    char show 老师 "char/sensei.png" left

# 一键切换
scene morning_classroom
```

---

### 🎮 UI 控制（v2.0 新增）

```pgn
textbox style=glass            # 毛玻璃效果
textbox opacity=0.85
textbox position=bottom        # bottom | middle | top

namebox show "???"
namebox hide
namebox color=#ff6600

indicator style=pulse          # pulse | bounce | arrow | none
```

---

### 🔌 插件系统

```pgn
# 声明依赖（脚本开头）
use Calculator 1.0.0

# 调用插件
plugin Calculator "1+2*3"
plugin ImageViewer "$file{images/opening.jpg}"
```

---

### 🛠️ 其他

```pgn
cls           # 清屏（终端模式）
save          # 触发存档点
autosave      # 自动存档
```

---

## 颜色表

| 颜色 | 关键词 | 十六进制 |
|------|--------|----------|
| 黑色 | `black` | `#888888` |
| 蓝色 | `blue` | `#5599ff` |
| 绿色 | `green` | `#55cc88` |
| 青色 | `aqua` | `#55cccc` |
| 红色 | `red` | `#ff5555` |
| 紫色 | `purple` | `#cc88ff` |
| 黄色 | `yellow` | `#ffdd55` |
| 白色 | `white` | `#e0e0e0` |
| 灰色 | `gray` | `#8888a0` |

---

## 快捷键

| 键 | 功能 |
|----|------|
| `Enter` / `左键点击` | 继续 / 跳过打字机 |
| `Ctrl` | 快进模式 |
| `Esc` | 游戏菜单（设置/存档/退出） |
| `F5` | 快速存档 |
| `F9` | 快速读档 |
| `Backspace` | 文本历史回看 |
| `F12` | 调试终端 |
| `A` | 自动模式 |

---

## 调试终端 (F12)

```
> help          # 显示帮助
> vars          # 查看所有变量
> set name val  # 设置变量
> add name val  # 增加变量
> history       # 选择历史
> endings       # 结局收集
> info          # 当前游戏信息
> goto line     # 跳转到行
> exit          # 退出调试
```

---

## 部署与打包

### Web 部署（零安装）
```bash
npm run build
# 将 dist/ 上传到任意静态服务器
```

### 桌面打包（Tauri）
```bash
npx tauri build    # → .exe / .dmg / .AppImage
```

### 移动端打包（Capacitor）
```bash
npx cap add android  # → Android Studio → .apk
npx cap add ios      # → Xcode → .ipa
```

### PWA（可安装）
```bash
npm run build
# 浏览器访问后点击"添加到主屏幕"
```

---

## v1.x → v2.0 迁移

**无需任何修改。** 所有 v1.x 脚本直接可用。v2.0 新增命令为可选的增强功能。

### v2.0 新增命令一览

| 命令 | 功能 | 类别 |
|------|------|------|
| `style` | 定义样式 | 样式 |
| `bg` | 背景控制 | 媒体 |
| `char` | 角色立绘 | 媒体 |
| `bgm` | 背景音乐 | 音频 |
| `sfx` | 音效 | 音频 |
| `video` | 视频播放 | 媒体 |
| `scene` | 场景预设 | 媒体 |
| `switch` | 多分支 | 流程 |
| `menu` | 条件选择 | 流程 |
| `call/return` | 子程序 | 流程 |
| `textbox` | 文本框样式 | UI |
| `namebox` | 说话人名框 | UI |
| `save/autosave` | 存档控制 | 系统 |

---

## 技术规格

- **运行时**: 浏览器 (Chrome/Edge/Firefox/Safari)
- **引擎**: TypeScript, React 18, Zustand
- **音频**: Web Audio API / Howler.js
- **存储**: IndexedDB (存档), localStorage (设置)
- **包大小**: ~240KB (gzip ~74KB)

---

> **PaperVisualNovel v2.0** — 让视觉小说，触手可及。

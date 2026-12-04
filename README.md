# INTERFERENCE

一个交互式双缝干涉实验模拟器，使用 Svelte 5 + TypeScript + Tailwind CSS 构建。

## 特性

- **实时物理模拟** - 基于双缝干涉公式 (Δy = λL/d) 动态计算并渲染条纹

- **直观控制** - 通过滑块调整三个核心参数：
  - 波长 (380-750 nm)

  - 双缝间距 (0.1-1.0 mm)

  - 屏幕距离 (0.5-2.0 m)

- **即时反馈** - 条纹间距随参数变化实时更新

- **响应式设计** - 适配桌面和移动设备

## 截图

![](./splash.png)

## 技术栈

- [Svelte 5](https://svelte.dev/) — 响应式前端框架

- [TypeScript](https://www.typescriptlang.org/) — 类型安全

- [Vite](https://vitejs.dev/) — 极速构建工具

- [Tailwind CSS 4](https://tailwindcss.com/) — 原子化 CSS 框架

- [shadcn-svelte](https://shadcn-svelte.com/) — 高质量 UI 组件库

- [bits-ui](https://bits-ui.com/) — 无样式 UI 原语

- [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — 等宽字体

## 快速开始

### 前置要求

- Node.js ≥ 20.19.0

- npm / pnpm / yarn

### 安装

```bash
git clone https://github.com/your-username/interference.git
cd interference
npm install
```

### 开发

```bash
npm run dev
```

访问 http://localhost:5173 查看应用。

### 构建

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

### 类型检查

```bash
npm run check
```

## 项目结构

```
interference/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── lib/
│   │   ├── components/ui/   # shadcn-svelte UI 组件
│   │   │   ├── card/        # 卡片组件
│   │   │   ├── item/        # 列表项组件
│   │   │   ├── separator/   # 分隔线组件
│   │   │   └── slider/      # 滑块组件
│   │   └── utils.ts         # 工具函数 (cn 等)
│   ├── App.svelte           # 主应用组件
│   ├── app.css              # 全局样式 (Tailwind + shadcn)
│   └── main.ts              # 应用入口
├── index.html               # HTML 模板
├── vite.config.ts           # Vite 配置
├── tsconfig.json            # TypeScript 配置
├── components.json          # shadcn-svelte 配置
└── package.json             # 项目依赖
```

## 物理原理

双缝干涉条纹间距由以下公式计算：

```
Δy = (λ × L) / d
```

其中：

- **Δy** — 相邻亮条纹间距 (mm)

- **λ** — 光波波长 (nm)

- **L** — 屏幕到双缝的距离 (m)

- **d** — 双缝间距 (mm)

模拟器实时计算该值，并在屏幕上渲染对应的干涉条纹图案。

## 使用说明

1. 打开应用后，中央区域显示干涉条纹图案

2. 使用下方的滑块调整三个物理参数

3. 条纹间距会实时变化，当前数值显示在卡片顶部

4. 中心虚线代表中央亮纹位置

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

[MIT](./LICENSE)

## 致谢

- 图标来自 [RemixIcon](https://remixicon.com/)

- UI 组件基于 [shadcn-svelte](https://shadcn-svelte.com/)

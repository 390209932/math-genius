# Math Genius - 数学天才

<div align="center">

![Vue 3](https://img.shields.io/badge/Vue-3.5.24-42b883?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178c6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.2.4-646cff?logo=vite)
![Element Plus](https://img.shields.io/badge/Element_Plus-2.13.1-409eff)
![License](https://img.shields.io/badge/License-MIT-green)

一个有趣的数学学习游戏应用，通过互动游戏提高数学能力。

[在线体验](#) | [快速开始](#快速开始) | [功能特性](#功能特性) | [部署指南](#部署指南)

</div>

## ✨ 功能特性

### 🎮 互动游戏
- ⚡ **快速计算** - 60秒限时算术挑战
  - 支持加减乘除四种运算
  - 三种难度级别（简单/中等/困难）
  - 实时计分和进度显示

- 🧠 **数字记忆** - 记忆数字序列
  - 逐级递增的难度系统
  - 可调节显示时间
  - 关卡式游戏体验

- 🔢 **数字猜谜** - 即将推出

### 📊 学习进度追踪
- 使用 ECharts 可视化展示学习数据
  - 游戏分布饼图
  - 正确率趋势图
  - 得分柱状图
  - 最近游戏记录列表

### 👤 个人中心
- 用户等级系统（新手/进阶/熟练/精通/大师）
- 成就统计展示
- 最佳记录追踪
- 本地数据管理

### 🚀 技术特性
- ⚡ Vue 3 + TypeScript + Vite
- 🎨 Element Plus UI 组件库
- 🍃 Pinia 状态管理
- 🛣️ Vue Router 路由
- 💾 Dexie (IndexedDB) 本地数据存储
- 📈 ECharts 数据可视化
- 📱 PWA 支持（可安装为应用，支持离线使用）
- 📱 响应式设计（支持手机/平板/电脑）

## 📸 应用截图

<!-- 添加应用截图 -->

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

访问 http://localhost:5173

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 📦 项目结构

```
math-genius/
├── public/              # 静态资源
├── src/
│   ├── components/      # 公共组件
│   │   └── Layout.vue  # 主布局组件
│   ├── database/        # IndexedDB 数据库
│   │   └── index.ts     # 数据库配置和操作
│   ├── router/          # 路由配置
│   │   └── index.ts
│   ├── stores/          # Pinia 状态管理
│   │   └── progress.ts  # 学习进度 store
│   ├── views/           # 页面视图
│   │   ├── GamesView.vue          # 游戏选择页
│   │   ├── ProgressView.vue       # 学习进度页
│   │   ├── ProfileView.vue        # 个人中心页
│   │   └── games/                 # 游戏页面
│   │       ├── SpeedCalcView.vue  # 快速计算
│   │       └── MemoryGameView.vue # 数字记忆
│   ├── App.vue          # 根组件
│   ├── main.ts          # 入口文件
│   └── style.css        # 全局样式
├── index.html           # HTML 模板
├── vite.config.ts       # Vite 配置
├── tsconfig.json        # TypeScript 配置
└── vercel.json          # Vercel 部署配置
```

## 🗺️ 路由说明

| 路径 | 组件 | 说明 |
|------|------|------|
| `/` | Layout/GamesView | 游戏选择页 |
| `/games` | GamesView | 游戏选择页 |
| `/game/speed-calc` | SpeedCalcView | 快速计算游戏 |
| `/game/memory` | MemoryGameView | 数字记忆游戏 |
| `/progress` | ProgressView | 学习进度页 |
| `/profile` | ProfileView | 个人中心页 |

## 🎯 核心功能实现

### 本地数据存储

使用 Dexie (IndexedDB) 存储：
- 游戏记录（游戏类型、得分、正确率等）
- 用户进度（总游戏次数、总答题数、最佳成绩等）

### PWA 支持

应用配置为渐进式 Web 应用：
- 可安装到桌面/主屏幕
- 支持离线访问
- Service Worker 缓存策略
- Web App Manifest

### 响应式设计

- 移动端优先设计
- 适配手机、平板、电脑等多种设备
- Element Plus 响应式组件

## 📝 开发计划

- [ ] 添加数字猜谜游戏
- [ ] 支持多语言切换
- [ ] 添加排行榜功能
- [ ] 支持自定义主题颜色
- [ ] 添加音效和动画
- [ ] 集成云存储同步功能

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

MIT License

## 📧 联系方式

如有问题或建议，欢迎提交 Issue。

---

<div align="center">

Made with ❤️ by Math Genius Team

</div>

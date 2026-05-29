# CrossPost - 跨平台内容发布工具

帮助创作者高效同步发布内容到多个平台的桌面应用。

## 支持平台

- 微信公众号
- 知乎
- B站
- 小红书

## 功能特性

- 📝 富文本和Markdown双模式编辑
- 🎨 各平台格式自动适配
- 🚀 一键发布到多个平台
- 🔐 账号统一管理
- 💾 草稿自动保存
- 👀 发布效果预览

## 技术栈

- **框架**: Electron
- **前端**: React 18 + TypeScript
- **状态管理**: Redux Toolkit
- **样式**: Tailwind CSS
- **编辑器**: TinyMCE
- **数据库**: SQLite
- **构建工具**: electron-vite + electron-builder

## 开发

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
npm install
```

### 启动开发模式

```bash
npm run dev
```

### 构建打包

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

## 项目结构

```
crosspost/
├── src/
│   ├── main/                 # Electron主进程
│   │   ├── index.ts         # 主入口
│   │   └── ipc/             # IPC通信处理
│   ├── preload/             # 预加载脚本
│   │   └── index.ts
│   ├── renderer/            # 渲染进程（前端）
│   │   ├── index.html
│   │   └── src/
│   │       ├── App.tsx
│   │       ├── components/  # UI组件
│   │       ├── pages/       # 页面组件
│   │       ├── stores/      # Redux状态
│   │       └── styles/      # 样式文件
│   └── shared/              # 共享代码
│       ├── types/           # TypeScript类型
│       └── constants/       # 常量定义
├── build/                   # 构建资源
├── dev-logs/                # 开发日志
└── package.json
```

## 开发日志

详见 `dev-logs/` 目录

## 许可证

MIT License

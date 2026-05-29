# CrossPost（）- 跨平台内容发布工具

<p align="center">
  <img src="crosspost/resources/icon.svg" alt="CrossPost Logo" width="100" height="100">
</p>

<p align="center">
  <strong>帮助创作者高效同步发布内容到多个平台</strong>
</p>

<p align="center">
  <a href="#功能特性">功能特性</a> •
  <a href="#支持平台">支持平台</a> •
  <a href="#快速开始">快速开始</a> •
  <a href="#技术架构">技术架构</a> •
  <a href="#开发日志">开发日志</a>
</p>

---

## 📖 项目简介

CrossPost（）是一款跨平台内容发布工具，旨在帮助内容创作者高效地将内容同步发布到多个平台，解决格式适配繁琐、重复操作多的痛点。

### 🎯 项目目标

- **一站式发布**：在一个界面中完成内容编辑，一键发布到多个平台
- **智能适配**：自动适配各平台的格式要求，无需手动调整
- **高效便捷**：减少重复操作，提升发布效率
- **可扩展性**：支持灵活添加更多平台

---

## ✨ 功能特性

### 📝 内容编辑
- 富文本编辑器（TinyMCE）
- Markdown编辑器（支持实时预览）
- 双模式自由切换
- 字符计数

### 🎨 平台适配
- 微信公众号格式转换
- 知乎格式转换
- B站格式转换
- 小红书格式转换
- 各平台限制检查

### 🚀 一键发布
- 多平台批量发布
- 模拟发布（预览效果）
- 真实发布（调用API）
- 发布队列管理

### 👤 账号管理
- OAuth授权登录
- Cookie登录
- 账号状态检测
- 统一管理界面

### 💾 数据管理
- 草稿自动保存
- 发布历史记录
- 本地数据存储

---

## 📱 支持平台

| 平台 | 内容类型 | 登录方式 | 状态 |
|------|----------|----------|------|
| 微信公众号 | 图文 | OAuth | ✅ 支持 |
| 知乎 | 文章/回答 | OAuth | ✅ 支持 |
| B站 | 动态/专栏 | Cookie | ✅ 支持 |
| 小红书 | 图文/视频笔记 | Cookie | ✅ 支持 |

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装

```bash
# 克隆仓库
git clone https://github.com/your-username/crosspost-.git
cd crosspost-

# 安装依赖
cd crosspost
npm install
```

### 启动Web版本（推荐测试）

```bash
cd crosspost-web
npm install
npx vite --port 3000
```

访问 http://localhost:3000

### 启动Electron版本

```bash
cd crosspost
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

---

## 🏗️ 技术架构

### 技术栈

- **框架**：Electron
- **前端**：React 18 + TypeScript
- **状态管理**：Redux Toolkit
- **样式**：Tailwind CSS
- **编辑器**：TinyMCE
- **数据库**：SQLite（Electron版本）
- **构建工具**：Vite + electron-builder

### 项目结构

```
crosspost-/
├── crosspost/                    # Electron版本
│   ├── src/
│   │   ├── main/                # 主进程
│   │   ├── renderer/            # 渲染进程
│   │   └── shared/              # 共享代码
│   ├── dev-logs/                # 开发日志
│   └── package.json
├── crosspost-web/                # Web版本
│   ├── src/
│   │   ├── renderer/            # 前端代码
│   │   └── shared/              # 共享代码
│   └── package.json
└── README.md
```

### 扩展架构

```typescript
// 平台适配器接口
interface PlatformAdapter {
  id: PlatformType
  name: string
  icon: string
  
  authenticate(): Promise<AuthResult>
  checkAuth(): Promise<boolean>
  convertContent(content: UnifiedContent): Promise<PlatformContent>
  publish(content: PlatformContent): Promise<PublishResult>
}
```

新增平台只需实现 `PlatformAdapter` 接口即可。

---

## 📅 开发日志

### 2026-05-29

#### ✅ 已完成

**项目初始化**
- [x] 创建项目基础结构
- [x] 配置Electron + React + TypeScript
- [x] 配置Vite构建工具
- [x] 配置Tailwind CSS

**核心功能**
- [x] 内容编辑器（富文本 + Markdown）
- [x] 平台格式转换引擎
- [x] 账号认证管理
- [x] 发布流程实现
- [x] 数据库存储

**Web版本**
- [x] 创建Web版本用于快速测试
- [x] 实现模拟API服务
- [x] 本地存储支持

#### 📝 待办事项

- [ ] 配置真实API密钥
- [ ] 完善错误处理
- [ ] 优化UI体验
- [ ] 添加更多测试

---

## 🤝 贡献指南

### PR规范

1. **基于PR添加新功能**
2. **每个PR只做一件事**：单一功能，细粒度
3. **PR标题与描述需清晰完整**：
   - 标题：一句话说明新增/修改了什么
   - 功能描述：说明该功能的作用与使用方式
   - 实现思路：简要说明技术选型或核心实现逻辑
   - 测试方式：如何验证该功能正常运行
4. **主分支保持可运行状态**

### 提交规范

```
<type>(<scope>): <subject>

类型：
- feat: 新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式（不影响功能）
- refactor: 重构
- test: 测试
- chore: 构建过程或辅助工具的变动
```

---

## 📄 许可证

MIT License

---

## 🙏 致谢

- [Electron](https://www.electronjs.org/)
- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [TinyMCE](https://www.tiny.cloud/)

---

<p align="center">
  Made with ❤️ by CrossPost Team
</p>

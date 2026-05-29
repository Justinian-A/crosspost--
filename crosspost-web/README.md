# CrossPost Web版本

跨平台内容发布工具的Web版本，用于快速测试功能。

## 启动方式

```bash
cd "D:/项目仓库/项目--跨平台/crosspost-web"
npm install
npx vite --port 3000
```

启动后访问：`http://localhost:3000`

## 功能说明

### 内容编辑
- 富文本编辑器（TinyMCE）
- Markdown编辑器
- 格式切换
- 字符计数

### 草稿管理
- 保存草稿（localStorage）
- 加载草稿
- 删除草稿
- 自动保存（30秒）

### 格式检查
- 各平台标题长度检查
- 各平台内容长度检查
- 图片数量检查
- 错误和警告提示

### 账号管理
- 模拟登录流程
- 连接状态显示
- 登出功能

### 发布功能
- 平台多选
- 模拟发布
- 发布历史记录

## 技术栈

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Redux Toolkit
- TinyMCE

## 与Electron版本的区别

| 功能 | Web版本 | Electron版本 |
|------|---------|--------------|
| 数据存储 | localStorage | SQLite |
| 账号登录 | 模拟 | 真实OAuth |
| 发布功能 | 模拟 | 真实发布 |
| 桌面集成 | ❌ | ✅ |
| 离线使用 | ❌ | ✅ |

## 目录结构

```
crosspost-web/
├── src/
│   ├── renderer/          # 前端代码
│   │   ├── index.html
│   │   └── src/
│   │       ├── components/
│   │       ├── pages/
│   │       ├── stores/
│   │       └── utils/     # 模拟API
│   └── shared/            # 共享代码
├── vite.config.ts
└── package.json
```

## 注意事项

1. Web版本使用localStorage存储数据，清除浏览器数据会丢失草稿
2. 账号登录是模拟的，不会真正连接平台
3. 发布功能是模拟的，不会真正发布内容
4. 主要用于功能测试和UI验证

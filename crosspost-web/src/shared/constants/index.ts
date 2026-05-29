// 平台配置
export const PLATFORMS = {
  wechat: {
    id: 'wechat',
    name: '微信公众号',
    icon: '📱',
    color: '#07c160',
    maxTitleLength: 64,
    maxContentLength: 20000,
    supportedFormats: ['richtext']
  },
  zhihu: {
    id: 'zhihu',
    name: '知乎',
    icon: '💡',
    color: '#0066ff',
    maxTitleLength: 100,
    maxContentLength: 50000,
    supportedFormats: ['richtext', 'markdown']
  },
  bilibili: {
    id: 'bilibili',
    name: 'B站',
    icon: '📺',
    color: '#fb7299',
    maxTitleLength: 80,
    maxContentLength: 2000,
    supportedFormats: ['richtext']
  },
  xiaohongshu: {
    id: 'xiaohongshu',
    name: '小红书',
    icon: '📕',
    color: '#ff2442',
    maxTitleLength: 20,
    maxContentLength: 1000,
    supportedFormats: ['richtext']
  }
} as const

// 应用配置
export const APP_CONFIG = {
  name: 'CrossPost',
  version: '1.0.0',
  description: '跨平台内容发布工具',
  autoSaveInterval: 30000, // 30秒自动保存
  publishInterval: 5000, // 发布间隔5秒
  maxImageSize: 10 * 1024 * 1024, // 10MB
  maxVideoSize: 500 * 1024 * 1024, // 500MB
  supportedImageFormats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
  supportedVideoFormats: ['mp4', 'avi', 'mov', 'wmv']
} as const

// 存储键名
export const STORAGE_KEYS = {
  drafts: 'crosspost_drafts',
  accounts: 'crosspost_accounts',
  settings: 'crosspost_settings',
  publishHistory: 'crosspost_publish_history'
} as const

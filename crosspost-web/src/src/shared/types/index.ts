// 统一内容模型 - 与平台无关的内容表示
export interface UnifiedContent {
  title: string
  content: string
  format: 'richtext' | 'markdown'
  coverImage?: string
  summary?: string
  tags?: string[]
  videos?: VideoFile[]
  images?: ImageFile[]
  createdAt: string
  updatedAt: string
}

export interface VideoFile {
  id: string
  name: string
  path: string
  size: number
  duration?: number
  thumbnail?: string
}

export interface ImageFile {
  id: string
  name: string
  path: string
  size: number
  width?: number
  height?: number
  alt?: string
}

// 平台类型
export type PlatformType = 'wechat' | 'zhihu' | 'bilibili' | 'xiaohongshu'

// 平台内容 - 转换后的平台特定内容
export interface PlatformContent {
  platform: PlatformType
  title: string
  content: string
  coverImage?: string
  summary?: string
  tags?: string[]
  extra?: Record<string, unknown>
}

// 发布结果
export interface PublishResult {
  success: boolean
  platform: PlatformType
  url?: string
  error?: string
  publishedAt: string
}

// 认证结果
export interface AuthResult {
  success: boolean
  platform: PlatformType
  userId?: string
  userName?: string
  avatar?: string
  error?: string
}

// 平台适配器接口
export interface PlatformAdapter {
  id: PlatformType
  name: string
  icon: string

  // 认证
  authenticate(): Promise<AuthResult>
  checkAuth(): Promise<boolean>
  logout(): Promise<void>

  // 内容转换
  convertContent(content: UnifiedContent): Promise<PlatformContent>

  // 发布
  publish(content: PlatformContent): Promise<PublishResult>

  // 预览
  preview(content: PlatformContent): Promise<string>
}

// 草稿
export interface Draft {
  id: string
  title: string
  content: UnifiedContent
  createdAt: string
  updatedAt: string
}

// 发布记录
export interface PublishRecord {
  id: string
  draftId: string
  platform: PlatformType
  title: string
  status: 'pending' | 'publishing' | 'success' | 'failed'
  result?: PublishResult
  createdAt: string
  publishedAt?: string
}

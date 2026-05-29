import { UnifiedContent, PlatformContent, PlatformType } from '../../../shared/types'
import { PLATFORMS } from '../../../shared/constants'

/**
 * 内容转换器基类
 * 负责将统一内容模型转换为各平台特定格式
 */
export abstract class ContentConverter {
  protected platform: PlatformType

  constructor(platform: PlatformType) {
    this.platform = platform
  }

  /**
   * 转换内容为目标平台格式
   */
  abstract convert(content: UnifiedContent): Promise<PlatformContent>

  /**
   * 验证内容是否符合平台要求
   */
  validate(content: UnifiedContent): ValidationResult {
    const config = PLATFORMS[this.platform]
    const errors: ValidationError[] = []

    // 检查标题长度
    if (content.title && content.title.length > config.maxTitleLength) {
      errors.push({
        field: 'title',
        message: `标题超出限制，最大${config.maxTitleLength}字，当前${content.title.length}字`
      })
    }

    // 检查内容长度
    const textContent = this.stripHtml(content.content)
    if (textContent.length > config.maxContentLength) {
      errors.push({
        field: 'content',
        message: `内容超出限制，最大${config.maxContentLength}字，当前${textContent.length}字`
      })
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 去除HTML标签，获取纯文本
   */
  protected stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').trim()
  }

  /**
   * 处理图片URL
   * 将本地图片路径转换为base64或上传后的URL
   */
  protected async processImages(content: string): Promise<string> {
    // 匹配所有图片标签
    const imgRegex = /<img[^>]+src="([^">]+)"/g
    let match
    let processedContent = content

    while ((match = imgRegex.exec(content)) !== null) {
      const imgSrc = match[1]

      // 如果是base64或者已经是URL，保持不变
      if (imgSrc.startsWith('data:') || imgSrc.startsWith('http')) {
        continue
      }

      // TODO: 处理本地图片路径
      // 1. 读取本地图片文件
      // 2. 转换为base64或上传到平台
      // 3. 替换图片URL
    }

    return processedContent
  }

  /**
   * 处理代码块
   * 根据平台支持的格式转换代码块
   */
  protected processCodeBlocks(content: string, style: 'highlight' | 'plain' | 'indent'): string {
    switch (style) {
      case 'highlight':
        // 保持原有代码高亮格式
        return content
      case 'plain':
        // 转换为纯文本代码块
        return content.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/gi, (_, code) => {
          return `<pre style="background:#f4f4f4;padding:16px;border-radius:4px;overflow-x:auto;"><code>${code}</code></pre>`
        })
      case 'indent':
        // 转换为缩进格式
        return content.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/gi, (_, code) => {
          return `<blockquote style="border-left:4px solid #ddd;padding:8px 16px;color:#666;">${code}</blockquote>`
        })
      default:
        return content
    }
  }

  /**
   * 处理链接
   * 根据平台规则处理链接
   */
  protected processLinks(content: string, style: 'keep' | 'remove' | 'footnote'): string {
    switch (style) {
      case 'keep':
        return content
      case 'remove':
        // 移除链接，只保留文本
        return content.replace(/<a[^>]*>(.*?)<\/a>/gi, '$1')
      case 'footnote':
        // 将链接转换为脚注
        let footnoteIndex = 0
        const footnotes: string[] = []
        const processed = content.replace(/<a[^>]+href="([^"]+)"[^>]*>(.*?)<\/a>/gi, (_, url, text) => {
          footnoteIndex++
          footnotes.push(`[${footnoteIndex}] ${url}`)
          return `${text}[${footnoteIndex}]`
        })
        if (footnotes.length > 0) {
          return `${processed}<hr/><p style="font-size:12px;color:#666;">参考链接：<br/>${footnotes.join('<br/>')}</p>`
        }
        return processed
      default:
        return content
    }
  }
}

// 验证结果类型
export interface ValidationResult {
  valid: boolean
  errors: ValidationError[]
}

export interface ValidationError {
  field: string
  message: string
}

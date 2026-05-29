import { UnifiedContent, PlatformContent } from '../../../shared/types'
import { ContentConverter, ValidationResult } from './ContentConverter'

/**
 * 知乎内容转换器
 */
export class ZhihuConverter extends ContentConverter {
  constructor() {
    super('zhihu')
  }

  async convert(content: UnifiedContent): Promise<PlatformContent> {
    let processedContent = content.content

    // 1. 处理图片
    processedContent = await this.processImages(processedContent)

    // 2. 知乎支持富文本和Markdown，这里保持HTML格式
    // 但需要调整一些样式以符合知乎的规范
    processedContent = this.adjustStylesForZhihu(processedContent)

    // 3. 处理代码块（知乎支持代码高亮）
    processedContent = this.processCodeBlocks(processedContent, 'highlight')

    // 4. 处理链接（知乎支持站内链接，外链需要特殊处理）
    processedContent = this.processLinksForZhihu(processedContent)

    return {
      platform: 'zhihu',
      title: content.title,
      content: processedContent,
      coverImage: content.coverImage,
      summary: content.summary || this.generateSummary(content.content),
      tags: content.tags,
      extra: {
        // 知乎特有字段
        topics: content.tags || [], // 话题标签
        column: '', // 专栏ID
        commentPermission: 'anyone' // anyone, follower, none
      }
    }
  }

  validate(content: UnifiedContent): ValidationResult {
    const baseResult = super.validate(content)
    const errors = [...baseResult.errors]

    // 知乎特定验证
    // 1. 检查话题标签数量
    if (content.tags && content.tags.length > 5) {
      errors.push({
        field: 'tags',
        message: '知乎最多添加5个话题标签'
      })
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 调整样式为知乎格式
   */
  private adjustStylesForZhihu(content: string): string {
    let processed = content

    // 知乎推荐的标题样式
    processed = processed.replace(/<h1>(.*?)<\/h1>/gi, '<h1 style="font-size:24px;font-weight:bold;margin:24px 0 16px;">$1</h1>')
    processed = processed.replace(/<h2>(.*?)<\/h2>/gi, '<h2 style="font-size:20px;font-weight:bold;margin:20px 0 12px;">$1</h2>')
    processed = processed.replace(/<h3>(.*?)<\/h3>/gi, '<h3 style="font-size:18px;font-weight:bold;margin:16px 0 8px;">$1</h3>')

    // 知乎推荐的段落样式
    processed = processed.replace(/<p>(.*?)<\/p>/gi, '<p style="margin:12px 0;line-height:1.8;">$1</p>')

    // 知乎推荐的引用样式
    processed = processed.replace(/<blockquote>([\s\S]*?)<\/blockquote>/gi, (_, text) => {
      return `<blockquote style="border-left:4px solid #0084ff;margin:16px 0;padding:12px 16px;color:#666;background:#f6f6f6;">
        ${text}
      </blockquote>`
    })

    return processed
  }

  /**
   * 处理链接为知乎格式
   */
  private processLinksForZhihu(content: string): string {
    // 知乎支持站内链接，外链会被转为跳转链接
    // 这里保持原样，知乎会自动处理
    return content
  }

  /**
   * 生成摘要
   */
  private generateSummary(content: string): string {
    const text = this.stripHtml(content)
    return text.substring(0, 200) + (text.length > 200 ? '...' : '')
  }
}

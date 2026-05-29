import { UnifiedContent, PlatformContent } from '../../../shared/types'
import { ContentConverter, ValidationResult } from './ContentConverter'

/**
 * 微信公众号内容转换器
 */
export class WechatConverter extends ContentConverter {
  constructor() {
    super('wechat')
  }

  async convert(content: UnifiedContent): Promise<PlatformContent> {
    // 处理内容
    let processedContent = content.content

    // 1. 处理图片（微信要求图片是已上传的URL）
    processedContent = await this.processImagesForWechat(processedContent)

    // 2. 处理代码块（微信不支持代码高亮，需要特殊处理）
    processedContent = this.processCodeBlocksForWechat(processedContent)

    // 3. 处理链接（微信中外链会被过滤，需要特殊处理）
    processedContent = this.processLinksForWechat(processedContent)

    // 4. 处理引用样式
    processedContent = this.processBlockquotes(processedContent)

    return {
      platform: 'wechat',
      title: content.title,
      content: processedContent,
      coverImage: content.coverImage,
      summary: content.summary || this.generateSummary(content.content),
      tags: content.tags,
      extra: {
        // 微信特有字段
        author: '',
        digest: content.summary || this.generateSummary(content.content),
        needOpenComment: true,
        onlyFansCanComment: false
      }
    }
  }

  validate(content: UnifiedContent): ValidationResult {
    const baseResult = super.validate(content)
    const errors = [...baseResult.errors]

    // 微信特定验证
    // 1. 检查封面图
    if (!content.coverImage) {
      errors.push({
        field: 'coverImage',
        message: '微信公众号需要封面图'
      })
    }

    // 2. 检查摘要长度
    const summary = content.summary || this.generateSummary(content.content)
    if (summary.length > 120) {
      errors.push({
        field: 'summary',
        message: `摘要超出限制，最大120字，当前${summary.length}字`
      })
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 处理图片为微信格式
   */
  private async processImagesForWechat(content: string): Promise<string> {
    // 微信要求图片必须是已上传到微信服务器的URL
    // 这里先保持原样，实际发布时需要调用微信API上传图片
    return content
  }

  /**
   * 处理代码块为微信格式
   */
  private processCodeBlocksForWechat(content: string): string {
    // 微信不支持<pre><code>格式，需要转换为带背景色的<div>
    return content.replace(/<pre><code>([\s\S]*?)<\/code><\/pre>/gi, (_, code) => {
      // 转义HTML实体
      const escapedCode = code
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')

      return `<section style="background:#f8f8f8;padding:16px;border-radius:4px;margin:16px 0;overflow-x:auto;">
        <pre style="margin:0;font-family:Consolas,Monaco,monospace;font-size:14px;line-height:1.5;color:#333;white-space:pre-wrap;word-break:break-all;">${escapedCode}</pre>
      </section>`
    })
  }

  /**
   * 处理链接为微信格式
   */
  private processLinksForWechat(content: string): string {
    // 微信会过滤外链，可以转换为脚注或删除
    return this.processLinks(content, 'footnote')
  }

  /**
   * 处理引用块
   */
  private processBlockquotes(content: string): string {
    return content.replace(/<blockquote>([\s\S]*?)<\/blockquote>/gi, (_, text) => {
      return `<section style="border-left:4px solid #ddd;margin:16px 0;padding:12px 16px;color:#666;background:#f9f9f9;">
        ${text}
      </section>`
    })
  }

  /**
   * 生成摘要
   */
  private generateSummary(content: string): string {
    const text = this.stripHtml(content)
    return text.substring(0, 100) + (text.length > 100 ? '...' : '')
  }
}

import { UnifiedContent, PlatformContent } from '../../../shared/types'
import { ContentConverter, ValidationResult } from './ContentConverter'

/**
 * B站内容转换器
 * B站主要支持视频+图文动态
 */
export class BilibiliConverter extends ContentConverter {
  constructor() {
    super('bilibili')
  }

  async convert(content: UnifiedContent): Promise<PlatformContent> {
    let processedContent = content.content

    // 1. B站图文动态内容较短，需要精简
    processedContent = this.simplifyContentForBilibili(processedContent)

    // 2. 处理图片（B站支持多图）
    processedContent = await this.processImages(processedContent)

    // 3. 处理@和话题
    processedContent = this.processMentionsAndTopics(processedContent)

    return {
      platform: 'bilibili',
      title: content.title,
      content: processedContent,
      coverImage: content.coverImage,
      summary: content.summary || this.generateSummary(content.content),
      tags: content.tags,
      extra: {
        // B站特有字段
        type: 'dynamic', // dynamic(动态) | article(专栏)
        topicId: '', // 话题ID
        categoryId: '', // 分区ID（视频用）
        videoAid: '', // 视频AV号（如果是视频）
        videoBvid: '', // 视频BV号（如果是视频）
        images: content.images || [] // 图片列表
      }
    }
  }

  validate(content: UnifiedContent): ValidationResult {
    const baseResult = super.validate(content)
    const errors = [...baseResult.errors]

    // B站特定验证
    // 1. 动态内容长度限制
    const textContent = this.stripHtml(content.content)
    if (textContent.length > 2000) {
      errors.push({
        field: 'content',
        message: 'B站动态内容最大2000字'
      })
    }

    // 2. 图片数量限制（最多9张）
    if (content.images && content.images.length > 9) {
      errors.push({
        field: 'images',
        message: 'B站动态最多9张图片'
      })
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 精简内容为B站格式
   */
  private simplifyContentForBilibili(content: string): string {
    let processed = content

    // B站动态不支持复杂的HTML，需要简化
    // 移除标题标签（B站动态没有标题）
    processed = processed.replace(/<h[1-6][^>]*>.*?<\/h[1-6]>/gi, '')

    // 简化样式
    processed = processed.replace(/style="[^"]*"/gi, '')

    // B站支持的基本标签：p, br, a, img, strong, em, blockquote
    // 移除不支持的标签
    processed = processed.replace(/<(?!\/?(p|br|a|img|strong|em|blockquote|ul|ol|li)[ >])[^>]+>/gi, '')

    return processed.trim()
  }

  /**
   * 处理@和话题
   */
  private processMentionsAndTopics(content: string): string {
    // B站使用 #话题# 格式
    // 这里将标签转换为B站话题格式
    return content
  }

  /**
   * 生成摘要
   */
  private generateSummary(content: string): string {
    const text = this.stripHtml(content)
    return text.substring(0, 100) + (text.length > 100 ? '...' : '')
  }
}

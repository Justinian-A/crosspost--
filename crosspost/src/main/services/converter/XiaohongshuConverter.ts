import { UnifiedContent, PlatformContent } from '../../../shared/types'
import { ContentConverter, ValidationResult } from './ContentConverter'

/**
 * 小红书内容转换器
 * 小红书主要支持图文笔记和视频笔记
 */
export class XiaohongshuConverter extends ContentConverter {
  constructor() {
    super('xiaohongshu')
  }

  async convert(content: UnifiedContent): Promise<PlatformContent> {
    let processedContent = content.content

    // 1. 小红书内容需要更加口语化、简洁
    processedContent = this.adjustStyleForXiaohongshu(processedContent)

    // 2. 处理图片（小红书图片需要特殊比例）
    processedContent = await this.processImages(processedContent)

    // 3. 处理话题标签（小红书使用 #话题 格式）
    processedContent = this.processTopicsForXiaohongshu(processedContent, content.tags)

    // 4. 处理表情符号（小红书常用emoji）
    processedContent = this.addEmojis(processedContent)

    return {
      platform: 'xiaohongshu',
      title: this.shortenTitle(content.title),
      content: processedContent,
      coverImage: content.coverImage,
      summary: content.summary || this.generateSummary(content.content),
      tags: content.tags,
      extra: {
        // 小红书特有字段
        type: 'note', // note(图文) | video(视频)
        location: '', // 位置信息
        topics: content.tags || [], // 话题
        atUsers: [], // @用户
        images: content.images || [], // 图片列表（最多9张，建议3:4比例）
        videoCover: '' // 视频封面
      }
    }
  }

  validate(content: UnifiedContent): ValidationResult {
    const baseResult = super.validate(content)
    const errors = [...baseResult.errors]

    // 小红书特定验证
    // 1. 标题长度限制（20字以内效果最佳）
    if (content.title && content.title.length > 20) {
      errors.push({
        field: 'title',
        message: '小红书标题建议20字以内，当前' + content.title.length + '字'
      })
    }

    // 2. 内容长度限制
    const textContent = this.stripHtml(content.content)
    if (textContent.length > 1000) {
      errors.push({
        field: 'content',
        message: '小红书笔记内容最大1000字'
      })
    }

    // 3. 图片数量限制（最多9张）
    if (content.images && content.images.length > 9) {
      errors.push({
        field: 'images',
        message: '小红书最多9张图片'
      })
    }

    // 4. 图片比例建议（3:4竖版效果最佳）
    if (content.images) {
      content.images.forEach((img, index) => {
        if (img.width && img.height) {
          const ratio = img.width / img.height
          if (ratio > 0.8 || ratio < 0.6) {
            errors.push({
              field: `images[${index}]`,
              message: `第${index + 1}张图片比例不是3:4，可能影响展示效果`
            })
          }
        }
      })
    }

    return {
      valid: errors.length === 0,
      errors
    }
  }

  /**
   * 调整内容为小红书风格
   */
  private adjustStyleForXiaohongshu(content: string): string {
    let processed = content

    // 小红书内容风格更口语化，这里主要处理格式
    // 移除复杂的HTML标签，保留基本格式
    processed = processed.replace(/<(?!\/?(p|br|strong|em|ul|ol|li)[ >])[^>]+>/gi, '')

    // 添加段落间距
    processed = processed.replace(/<p>(.*?)<\/p>/gi, '<p style="margin:16px 0;line-height:1.8;">$1</p>')

    return processed.trim()
  }

  /**
   * 缩短标题
   */
  private shortenTitle(title: string): string {
    if (title.length <= 20) {
      return title
    }
    return title.substring(0, 18) + '...'
  }

  /**
   * 处理话题标签
   */
  private processTopicsForXiaohongshu(content: string, tags?: string[]): string {
    if (!tags || tags.length === 0) {
      return content
    }

    // 小红书话题格式：#话题#
    const topicTags = tags.map((tag) => `#${tag}#`).join(' ')

    // 在内容末尾添加话题
    return `${content}\n\n${topicTags}`
  }

  /**
   * 添加表情符号
   */
  private addEmojis(content: string): string {
    // 在适当位置添加emoji，使内容更生动
    // 这里简单处理，在段落开头添加
    const emojis = ['✨', '💡', '📝', '🎯', '💪', '🌟', '📌', '❤️']

    return content.replace(/<p>/gi, () => {
      const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)]
      return `<p>${randomEmoji} `
    })
  }

  /**
   * 生成摘要
   */
  private generateSummary(content: string): string {
    const text = this.stripHtml(content)
    return text.substring(0, 80) + (text.length > 80 ? '...' : '')
  }
}

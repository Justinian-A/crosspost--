import { UnifiedContent, PlatformType } from '../../../shared/types'
import { PLATFORMS } from '../../../shared/constants'
import { ConverterFactory } from '../converter'

/**
 * 内容验证器
 * 验证内容是否符合各平台要求
 */
export class ContentValidator {
  /**
   * 验证内容是否符合指定平台的要求
   */
  static validateForPlatform(content: UnifiedContent, platform: PlatformType): ValidationResult {
    const converter = ConverterFactory.getConverter(platform)
    const result = converter.validate(content)

    return {
      platform,
      valid: result.valid,
      errors: result.errors,
      warnings: this.generateWarnings(content, platform)
    }
  }

  /**
   * 验证内容是否符合所有平台的要求
   */
  static validateForAllPlatforms(content: UnifiedContent): ValidationReport {
    const platforms: PlatformType[] = ['wechat', 'zhihu', 'bilibili', 'xiaohongshu']
    const results: ValidationResult[] = []

    platforms.forEach((platform) => {
      results.push(this.validateForPlatform(content, platform))
    })

    const allValid = results.every((r) => r.valid)
    const validPlatforms = results.filter((r) => r.valid).map((r) => r.platform)
    const invalidPlatforms = results.filter((r) => !r.valid).map((r) => r.platform)

    return {
      allValid,
      validPlatforms,
      invalidPlatforms,
      results
    }
  }

  /**
   * 生成警告信息
   */
  private static generateWarnings(content: UnifiedContent, platform: PlatformType): string[] {
    const warnings: string[] = []
    const config = PLATFORMS[platform]

    // 检查标题长度（接近限制时警告）
    if (content.title) {
      const titleUsage = content.title.length / config.maxTitleLength
      if (titleUsage > 0.8 && titleUsage <= 1) {
        warnings.push(`标题长度接近限制（${content.title.length}/${config.maxTitleLength}）`)
      }
    }

    // 检查内容长度
    const textContent = content.content.replace(/<[^>]*>/g, '')
    const contentUsage = textContent.length / config.maxContentLength
    if (contentUsage > 0.8 && contentUsage <= 1) {
      warnings.push(`内容长度接近限制（${textContent.length}/${config.maxContentLength}）`)
    }

    // 检查图片数量
    const imageCount = (content.content.match(/<img/g) || []).length
    if (platform === 'bilibili' || platform === 'xiaohongshu') {
      if (imageCount > 6 && imageCount <= 9) {
        warnings.push(`图片数量较多（${imageCount}张），建议精选`)
      }
    }

    return warnings
  }

  /**
   * 获取内容统计信息
   */
  static getContentStats(content: UnifiedContent): ContentStats {
    const textContent = content.content.replace(/<[^>]*>/g, '')
    const imageCount = (content.content.match(/<img/g) || []).length
    const linkCount = (content.content.match(/<a/g) || []).length
    const videoCount = content.videos?.length || 0

    return {
      charCount: textContent.length,
      wordCount: this.countWords(textContent),
      imageCount,
      videoCount,
      linkCount,
      readingTime: Math.ceil(textContent.length / 500) // 假设每分钟500字
    }
  }

  /**
   * 统计字数（中文按字，英文按词）
   */
  private static countWords(text: string): number {
    // 中文字符
    const chineseChars = text.match(/[一-龥]/g) || []
    // 英文单词
    const englishWords = text.match(/[a-zA-Z]+/g) || []

    return chineseChars.length + englishWords.length
  }
}

// 验证结果类型
export interface ValidationResult {
  platform: PlatformType
  valid: boolean
  errors: Array<{ field: string; message: string }>
  warnings: string[]
}

// 验证报告类型
export interface ValidationReport {
  allValid: boolean
  validPlatforms: PlatformType[]
  invalidPlatforms: PlatformType[]
  results: ValidationResult[]
}

// 内容统计类型
export interface ContentStats {
  charCount: number
  wordCount: number
  imageCount: number
  videoCount: number
  linkCount: number
  readingTime: number // 分钟
}

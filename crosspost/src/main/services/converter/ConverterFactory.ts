import { PlatformType } from '../../../shared/types'
import { ContentConverter } from './ContentConverter'
import { WechatConverter } from './WechatConverter'
import { ZhihuConverter } from './ZhihuConverter'
import { BilibiliConverter } from './BilibiliConverter'
import { XiaohongshuConverter } from './XiaohongshuConverter'

/**
 * 内容转换器工厂
 * 根据平台类型创建对应的转换器实例
 */
export class ConverterFactory {
  private static converters: Map<PlatformType, ContentConverter> = new Map()

  /**
   * 获取指定平台的转换器
   */
  static getConverter(platform: PlatformType): ContentConverter {
    if (!this.converters.has(platform)) {
      this.converters.set(platform, this.createConverter(platform))
    }
    return this.converters.get(platform)!
  }

  /**
   * 获取所有平台的转换器
   */
  static getAllConverters(): Map<PlatformType, ContentConverter> {
    const platforms: PlatformType[] = ['wechat', 'zhihu', 'bilibili', 'xiaohongshu']

    platforms.forEach((platform) => {
      if (!this.converters.has(platform)) {
        this.converters.set(platform, this.createConverter(platform))
      }
    })

    return this.converters
  }

  /**
   * 创建转换器实例
   */
  private static createConverter(platform: PlatformType): ContentConverter {
    switch (platform) {
      case 'wechat':
        return new WechatConverter()
      case 'zhihu':
        return new ZhihuConverter()
      case 'bilibili':
        return new BilibiliConverter()
      case 'xiaohongshu':
        return new XiaohongshuConverter()
      default:
        throw new Error(`Unsupported platform: ${platform}`)
    }
  }
}

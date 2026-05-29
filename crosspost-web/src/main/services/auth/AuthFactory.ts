import { PlatformType, AuthResult } from '../../../shared/types'
import { AuthService } from './AuthService'
import { WechatAuth } from './WechatAuth'
import { ZhihuAuth } from './ZhihuAuth'
import { BilibiliAuth } from './BilibiliAuth'
import { XiaohongshuAuth } from './XiaohongshuAuth'

/**
 * 认证处理器接口
 */
export interface AuthHandler {
  authenticate(): Promise<AuthResult>
  checkAuth(): Promise<boolean>
  logout(): Promise<void>
}

/**
 * 认证工厂
 * 根据平台类型创建对应的认证处理器
 */
export class AuthFactory {
  private static handlers: Map<PlatformType, AuthHandler> = new Map()

  /**
   * 获取指定平台的认证处理器
   */
  static getHandler(platform: PlatformType): AuthHandler {
    if (!this.handlers.has(platform)) {
      this.handlers.set(platform, this.createHandler(platform))
    }
    return this.handlers.get(platform)!
  }

  /**
   * 获取所有平台的认证处理器
   */
  static getAllHandlers(): Map<PlatformType, AuthHandler> {
    const platforms: PlatformType[] = ['wechat', 'zhihu', 'bilibili', 'xiaohongshu']

    platforms.forEach((platform) => {
      if (!this.handlers.has(platform)) {
        this.handlers.set(platform, this.createHandler(platform))
      }
    })

    return this.handlers
  }

  /**
   * 创建认证处理器实例
   */
  private static createHandler(platform: PlatformType): AuthHandler {
    switch (platform) {
      case 'wechat':
        return new WechatAuth()
      case 'zhihu':
        return new ZhihuAuth()
      case 'bilibili':
        return new BilibiliAuth()
      case 'xiaohongshu':
        return new XiaohongshuAuth()
      default:
        throw new Error(`Unsupported platform: ${platform}`)
    }
  }
}

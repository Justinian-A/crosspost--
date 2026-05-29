import { UnifiedContent, PlatformType, PlatformContent, PublishResult } from '../../../shared/types'
import { ConverterFactory } from '../converter'
import { AuthService, AuthFactory } from '../auth'

/**
 * 发布状态枚举
 */
export type PublishStatus = 'pending' | 'converting' | 'publishing' | 'success' | 'failed'

/**
 * 发布任务接口
 */
export interface PublishTask {
  id: string
  content: UnifiedContent
  platforms: PlatformType[]
  mode: 'simulate' | 'real'
  status: PublishStatus
  results: Map<PlatformType, PublishResult>
  createdAt: string
  startedAt?: string
  completedAt?: string
  error?: string
}

/**
 * 发布服务
 * 负责管理发布队列和执行发布任务
 */
export class PublishService {
  private static instance: PublishService
  private tasks: Map<string, PublishTask> = new Map()
  private isProcessing: boolean = false
  private publishInterval: number = 5000 // 发布间隔（毫秒）

  private constructor() {}

  /**
   * 获取单例实例
   */
  static getInstance(): PublishService {
    if (!PublishService.instance) {
      PublishService.instance = new PublishService()
    }
    return PublishService.instance
  }

  /**
   * 创建发布任务
   */
  createTask(content: UnifiedContent, platforms: PlatformType[], mode: 'simulate' | 'real' = 'simulate'): PublishTask {
    const task: PublishTask = {
      id: `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      content,
      platforms,
      mode,
      status: 'pending',
      results: new Map(),
      createdAt: new Date().toISOString()
    }

    this.tasks.set(task.id, task)

    // 异步处理任务
    this.processNextTask()

    return task
  }

  /**
   * 获取任务状态
   */
  getTask(taskId: string): PublishTask | undefined {
    return this.tasks.get(taskId)
  }

  /**
   * 获取所有任务
   */
  getAllTasks(): PublishTask[] {
    return Array.from(this.tasks.values())
  }

  /**
   * 处理下一个任务
   */
  private async processNextTask(): Promise<void> {
    if (this.isProcessing) {
      return
    }

    // 找到下一个待处理的任务
    const pendingTask = Array.from(this.tasks.values()).find((task) => task.status === 'pending')

    if (!pendingTask) {
      return
    }

    this.isProcessing = true
    pendingTask.status = 'converting'
    pendingTask.startedAt = new Date().toISOString()

    try {
      // 为每个平台发布内容
      for (const platform of pendingTask.platforms) {
        try {
          // 转换内容格式
          pendingTask.status = 'converting'
          const converter = ConverterFactory.getConverter(platform)
          const platformContent = await converter.convert(pendingTask.content)

          // 发布到平台
          pendingTask.status = 'publishing'

          if (pendingTask.mode === 'simulate') {
            // 模拟发布
            const result = await this.simulatePublish(platform, platformContent)
            pendingTask.results.set(platform, result)
          } else {
            // 真实发布
            const result = await this.realPublish(platform, platformContent)
            pendingTask.results.set(platform, result)
          }

          // 发布间隔
          if (pendingTask.platforms.indexOf(platform) < pendingTask.platforms.length - 1) {
            await this.delay(this.publishInterval)
          }
        } catch (error) {
          pendingTask.results.set(platform, {
            success: false,
            platform,
            error: error instanceof Error ? error.message : '发布失败',
            publishedAt: new Date().toISOString()
          })
        }
      }

      // 检查是否所有平台都发布成功
      const allSuccess = Array.from(pendingTask.results.values()).every((r) => r.success)
      pendingTask.status = allSuccess ? 'success' : 'failed'
      pendingTask.completedAt = new Date().toISOString()
    } catch (error) {
      pendingTask.status = 'failed'
      pendingTask.error = error instanceof Error ? error.message : '任务处理失败'
      pendingTask.completedAt = new Date().toISOString()
    }

    this.isProcessing = false

    // 处理下一个任务
    this.processNextTask()
  }

  /**
   * 模拟发布
   */
  private async simulatePublish(platform: PlatformType, content: PlatformContent): Promise<PublishResult> {
    // 模拟发布延迟
    await this.delay(1000)

    console.log(`[Simulate] Publishing to ${platform}:`, {
      title: content.title,
      contentLength: content.content.length,
      tags: content.tags
    })

    return {
      success: true,
      platform,
      url: `https://example.com/${platform}/simulated-post`,
      publishedAt: new Date().toISOString()
    }
  }

  /**
   * 真实发布
   */
  private async realPublish(platform: PlatformType, content: PlatformContent): Promise<PublishResult> {
    const authService = AuthService.getInstance()
    const authHandler = AuthFactory.getHandler(platform)

    // 检查是否已登录
    const isConnected = await authHandler.checkAuth()
    if (!isConnected) {
      return {
        success: false,
        platform,
        error: '未登录，请先连接账号',
        publishedAt: new Date().toISOString()
      }
    }

    // 获取账号信息
    const account = authService.getAccount(platform)
    if (!account) {
      return {
        success: false,
        platform,
        error: '账号信息不存在',
        publishedAt: new Date().toISOString()
      }
    }

    // 根据平台调用不同的发布API
    try {
      switch (platform) {
        case 'wechat':
          return await this.publishToWechat(content, account)
        case 'zhihu':
          return await this.publishToZhihu(content, account)
        case 'bilibili':
          return await this.publishToBilibili(content, account)
        case 'xiaohongshu':
          return await this.publishToXiaohongshu(content, account)
        default:
          return {
            success: false,
            platform,
            error: '不支持的平台',
            publishedAt: new Date().toISOString()
          }
      }
    } catch (error) {
      return {
        success: false,
        platform,
        error: error instanceof Error ? error.message : '发布失败',
        publishedAt: new Date().toISOString()
      }
    }
  }

  /**
   * 发布到微信公众号
   */
  private async publishToWechat(content: PlatformContent, account: any): Promise<PublishResult> {
    // 注意：实际使用需要调用微信公众号API
    // 这里返回模拟数据
    await this.delay(2000)

    return {
      success: true,
      platform: 'wechat',
      url: 'https://mp.weixin.qq.com/s/mock-article-id',
      publishedAt: new Date().toISOString()
    }
  }

  /**
   * 发布到知乎
   */
  private async publishToZhihu(content: PlatformContent, account: any): Promise<PublishResult> {
    // 注意：实际使用需要调用知乎API
    // 这里返回模拟数据
    await this.delay(1500)

    return {
      success: true,
      platform: 'zhihu',
      url: 'https://zhuanlan.zhihu.com/p/mock-article-id',
      publishedAt: new Date().toISOString()
    }
  }

  /**
   * 发布到B站
   */
  private async publishToBilibili(content: PlatformContent, account: any): Promise<PublishResult> {
    // 注意：实际使用需要调用B站API
    // 这里返回模拟数据
    await this.delay(1800)

    return {
      success: true,
      platform: 'bilibili',
      url: 'https://www.bilibili.com/read/cv/mock-article-id',
      publishedAt: new Date().toISOString()
    }
  }

  /**
   * 发布到小红书
   */
  private async publishToXiaohongshu(content: PlatformContent, account: any): Promise<PublishResult> {
    // 注意：实际使用需要调用小红书API
    // 这里返回模拟数据
    await this.delay(1200)

    return {
      success: true,
      platform: 'xiaohongshu',
      url: 'https://www.xiaohongshu.com/explore/mock-note-id',
      publishedAt: new Date().toISOString()
    }
  }

  /**
   * 延迟函数
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  /**
   * 清除已完成的任务
   */
  clearCompletedTasks(): void {
    for (const [taskId, task] of this.tasks.entries()) {
      if (task.status === 'success' || task.status === 'failed') {
        this.tasks.delete(taskId)
      }
    }
  }

  /**
   * 取消任务
   */
  cancelTask(taskId: string): boolean {
    const task = this.tasks.get(taskId)
    if (task && task.status === 'pending') {
      this.tasks.delete(taskId)
      return true
    }
    return false
  }
}

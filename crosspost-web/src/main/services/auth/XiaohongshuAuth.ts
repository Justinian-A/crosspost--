import { BrowserWindow } from 'electron'
import { PlatformType, AuthResult } from '../../../shared/types'
import { AuthService, AccountInfo } from './AuthService'

/**
 * 小红书认证处理器
 * 使用Cookie/Session方式登录
 */
export class XiaohongshuAuth {
  private authService: AuthService

  constructor() {
    this.authService = AuthService.getInstance()
  }

  /**
   * 开始登录流程
   */
  async authenticate(): Promise<AuthResult> {
    try {
      // 创建登录窗口
      const loginWindow = new BrowserWindow({
        width: 800,
        height: 600,
        title: '小红书登录',
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      })

      // 小红书登录页面
      const loginUrl = 'https://www.xiaohongshu.com'

      // 加载登录页面
      loginWindow.loadURL(loginUrl)

      // 等待用户登录成功
      const cookies = await this.waitForLogin(loginWindow)

      // 关闭登录窗口
      loginWindow.close()

      if (!cookies) {
        return {
          success: false,
          platform: 'xiaohongshu',
          error: '用户取消登录'
        }
      }

      // 获取用户信息
      const userInfo = await this.getUserInfo(cookies)

      // 保存账号信息
      const accountInfo: AccountInfo = {
        id: this.authService.generateAccountId('xiaohongshu'),
        platform: 'xiaohongshu',
        name: userInfo.nickname || '小红书用户',
        avatar: userInfo.avatar,
        cookies: cookies,
        connectedAt: new Date().toISOString()
      }

      this.authService.saveAccount(accountInfo)

      return {
        success: true,
        platform: 'xiaohongshu',
        userId: userInfo.userId,
        userName: userInfo.nickname
      }
    } catch (error) {
      return {
        success: false,
        platform: 'xiaohongshu',
        error: error instanceof Error ? error.message : '认证失败'
      }
    }
  }

  /**
   * 检查登录状态
   */
  async checkAuth(): Promise<boolean> {
    if (!this.authService.isConnected('xiaohongshu')) {
      return false
    }

    // 验证cookies是否有效
    const account = this.authService.getAccount('xiaohongshu')
    if (!account?.cookies) {
      return false
    }

    try {
      const userInfo = await this.getUserInfo(account.cookies)
      return !!userInfo.userId
    } catch {
      return false
    }
  }

  /**
   * 登出
   */
  async logout(): Promise<void> {
    this.authService.clearAuth('xiaohongshu')
    this.authService.removeAccount('xiaohongshu')
  }

  /**
   * 等待用户登录成功
   */
  private waitForLogin(loginWindow: BrowserWindow): Promise<string | null> {
    return new Promise((resolve) => {
      // 定时检查cookies
      const checkInterval = setInterval(async () => {
        try {
          const cookies = await loginWindow.webContents.session.cookies.get({
            domain: '.xiaohongshu.com'
          })

          // 检查是否有登录相关的cookie
          const hasLoginCookie = cookies.some(
            (cookie) => cookie.name === 'web_session' || cookie.name === 'xsecappid'
          )

          if (hasLoginCookie) {
            clearInterval(checkInterval)
            const cookieString = cookies
              .map((cookie) => `${cookie.name}=${cookie.value}`)
              .join('; ')

            resolve(cookieString)
          }
        } catch {
          // 忽略错误
        }
      }, 1000)

      // 窗口关闭时返回null
      loginWindow.on('closed', () => {
        clearInterval(checkInterval)
        resolve(null)
      })
    })
  }

  /**
   * 获取用户信息
   */
  private async getUserInfo(cookies: string): Promise<any> {
    // 注意：实际使用需要调用小红书API
    // 这里返回模拟数据
    return {
      userId: 'mock_user_id',
      nickname: '小红书用户',
      avatar: ''
    }
  }
}

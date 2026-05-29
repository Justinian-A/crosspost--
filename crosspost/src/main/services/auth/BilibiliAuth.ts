import { BrowserWindow } from 'electron'
import { PlatformType, AuthResult } from '../../../shared/types'
import { AuthService, AccountInfo } from './AuthService'

/**
 * B站认证处理器
 * 使用Cookie/Session方式登录
 */
export class BilibiliAuth {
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
        title: 'B站登录',
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      })

      // B站登录页面
      const loginUrl = 'https://passport.bilibili.com/login'

      // 加载登录页面
      loginWindow.loadURL(loginUrl)

      // 等待用户登录成功
      const cookies = await this.waitForLogin(loginWindow)

      // 关闭登录窗口
      loginWindow.close()

      if (!cookies) {
        return {
          success: false,
          platform: 'bilibili',
          error: '用户取消登录'
        }
      }

      // 获取用户信息
      const userInfo = await this.getUserInfo(cookies)

      // 保存账号信息
      const accountInfo: AccountInfo = {
        id: this.authService.generateAccountId('bilibili'),
        platform: 'bilibili',
        name: userInfo.uname || 'B站用户',
        avatar: userInfo.face,
        cookies: cookies,
        connectedAt: new Date().toISOString()
      }

      this.authService.saveAccount(accountInfo)

      return {
        success: true,
        platform: 'bilibili',
        userId: userInfo.mid,
        userName: userInfo.uname
      }
    } catch (error) {
      return {
        success: false,
        platform: 'bilibili',
        error: error instanceof Error ? error.message : '认证失败'
      }
    }
  }

  /**
   * 检查登录状态
   */
  async checkAuth(): Promise<boolean> {
    if (!this.authService.isConnected('bilibili')) {
      return false
    }

    // 验证cookies是否有效
    const account = this.authService.getAccount('bilibili')
    if (!account?.cookies) {
      return false
    }

    try {
      const userInfo = await this.getUserInfo(account.cookies)
      return !!userInfo.mid
    } catch {
      return false
    }
  }

  /**
   * 登出
   */
  async logout(): Promise<void> {
    this.authService.clearAuth('bilibili')
    this.authService.removeAccount('bilibili')
  }

  /**
   * 等待用户登录成功
   */
  private waitForLogin(loginWindow: BrowserWindow): Promise<string | null> {
    return new Promise((resolve) => {
      // 监听页面加载完成
      loginWindow.webContents.on('did-finish-load', async () => {
        const currentUrl = loginWindow.webContents.getURL()

        // 检查是否登录成功（URL变化或页面内容变化）
        if (currentUrl.includes('bilibili.com') && !currentUrl.includes('passport.bilibili.com')) {
          // 获取cookies
          const cookies = await loginWindow.webContents.session.cookies.get({
            domain: '.bilibili.com'
          })

          if (cookies.length > 0) {
            const cookieString = cookies
              .map((cookie) => `${cookie.name}=${cookie.value}`)
              .join('; ')

            resolve(cookieString)
          }
        }
      })

      // 窗口关闭时返回null
      loginWindow.on('closed', () => {
        resolve(null)
      })
    })
  }

  /**
   * 获取用户信息
   */
  private async getUserInfo(cookies: string): Promise<any> {
    // 注意：实际使用需要调用B站API
    // 这里返回模拟数据
    return {
      mid: 'mock_user_id',
      uname: 'B站用户',
      face: ''
    }
  }
}

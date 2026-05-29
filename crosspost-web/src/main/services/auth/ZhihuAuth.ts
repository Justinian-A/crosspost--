import { BrowserWindow } from 'electron'
import { PlatformType, AuthResult } from '../../../shared/types'
import { AuthService, AccountInfo } from './AuthService'

/**
 * 知乎认证处理器
 * 使用OAuth2.0授权流程
 */
export class ZhihuAuth {
  private authService: AuthService

  constructor() {
    this.authService = AuthService.getInstance()
  }

  /**
   * 开始OAuth认证流程
   */
  async authenticate(): Promise<AuthResult> {
    try {
      // 创建登录窗口
      const loginWindow = new BrowserWindow({
        width: 800,
        height: 600,
        title: '知乎登录',
        webPreferences: {
          nodeIntegration: false,
          contextIsolation: true
        }
      })

      // 知乎OAuth授权URL
      // 注意：实际使用需要替换为真实的ClientID和回调地址
      const clientId = 'YOUR_ZHIHU_CLIENT_ID'
      const redirectUri = encodeURIComponent('https://your-callback-url.com/callback')
      const authUrl = `https://www.zhihu.com/oauth2/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=profile`

      // 加载登录页面
      loginWindow.loadURL(authUrl)

      // 等待用户授权
      const code = await this.waitForAuthCode(loginWindow)

      // 关闭登录窗口
      loginWindow.close()

      if (!code) {
        return {
          success: false,
          platform: 'zhihu',
          error: '用户取消登录'
        }
      }

      // 用code换取access_token
      const tokenData = await this.getAccessToken(code)

      if (!tokenData.access_token) {
        return {
          success: false,
          platform: 'zhihu',
          error: '获取access_token失败'
        }
      }

      // 获取用户信息
      const userInfo = await this.getUserInfo(tokenData.access_token)

      // 保存账号信息
      const accountInfo: AccountInfo = {
        id: this.authService.generateAccountId('zhihu'),
        platform: 'zhihu',
        name: userInfo.name || '知乎用户',
        avatar: userInfo.avatar_url,
        accessToken: tokenData.access_token,
        refreshToken: tokenData.refresh_token,
        expiresAt: Date.now() + tokenData.expires_in * 1000,
        connectedAt: new Date().toISOString()
      }

      this.authService.saveAccount(accountInfo)

      return {
        success: true,
        platform: 'zhihu',
        userId: userInfo.id,
        userName: userInfo.name
      }
    } catch (error) {
      return {
        success: false,
        platform: 'zhihu',
        error: error instanceof Error ? error.message : '认证失败'
      }
    }
  }

  /**
   * 检查登录状态
   */
  async checkAuth(): Promise<boolean> {
    return this.authService.isConnected('zhihu')
  }

  /**
   * 登出
   */
  async logout(): Promise<void> {
    this.authService.clearAuth('zhihu')
    this.authService.removeAccount('zhihu')
  }

  /**
   * 等待授权码
   */
  private waitForAuthCode(loginWindow: BrowserWindow): Promise<string | null> {
    return new Promise((resolve) => {
      loginWindow.webContents.on('will-redirect', (event, url) => {
        const code = this.extractCodeFromUrl(url)
        if (code) {
          resolve(code)
        }
      })

      loginWindow.webContents.on('will-navigate', (event, url) => {
        const code = this.extractCodeFromUrl(url)
        if (code) {
          resolve(code)
        }
      })

      loginWindow.on('closed', () => {
        resolve(null)
      })
    })
  }

  /**
   * 从URL中提取授权码
   */
  private extractCodeFromUrl(url: string): string | null {
    try {
      const urlObj = new URL(url)
      return urlObj.searchParams.get('code')
    } catch {
      return null
    }
  }

  /**
   * 获取access_token
   */
  private async getAccessToken(code: string): Promise<any> {
    // 注意：实际使用需要调用知乎API
    // 这里返回模拟数据
    return {
      access_token: 'mock_access_token',
      refresh_token: 'mock_refresh_token',
      expires_in: 86400,
      token_type: 'Bearer'
    }
  }

  /**
   * 获取用户信息
   */
  private async getUserInfo(accessToken: string): Promise<any> {
    // 注意：实际使用需要调用知乎API
    // 这里返回模拟数据
    return {
      id: 'mock_user_id',
      name: '知乎用户',
      avatar_url: ''
    }
  }
}

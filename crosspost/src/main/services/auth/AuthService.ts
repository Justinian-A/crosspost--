import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { PlatformType, AuthResult } from '../../../shared/types'

/**
 * 账号信息接口
 */
export interface AccountInfo {
  id: string
  platform: PlatformType
  name: string
  avatar?: string
  accessToken?: string
  refreshToken?: string
  cookies?: string
  expiresAt?: number
  connectedAt: string
  lastChecked?: string
}

/**
 * 认证服务
 * 负责管理各平台的账号认证信息
 */
export class AuthService {
  private static instance: AuthService
  private accounts: Map<PlatformType, AccountInfo> = new Map()
  private storagePath: string

  private constructor() {
    // 获取应用数据目录
    const userDataPath = app.getPath('userData')
    this.storagePath = join(userDataPath, 'accounts.json')

    // 加载已保存的账号
    this.loadAccounts()
  }

  /**
   * 获取单例实例
   */
  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  /**
   * 加载账号信息
   */
  private loadAccounts(): void {
    try {
      if (existsSync(this.storagePath)) {
        const data = readFileSync(this.storagePath, 'utf-8')
        const accountsArray: AccountInfo[] = JSON.parse(data)

        accountsArray.forEach((account) => {
          this.accounts.set(account.platform, account)
        })
      }
    } catch (error) {
      console.error('Failed to load accounts:', error)
    }
  }

  /**
   * 保存账号信息
   */
  private saveAccounts(): void {
    try {
      const accountsArray = Array.from(this.accounts.values())
      writeFileSync(this.storagePath, JSON.stringify(accountsArray, null, 2), 'utf-8')
    } catch (error) {
      console.error('Failed to save accounts:', error)
    }
  }

  /**
   * 获取指定平台的账号信息
   */
  getAccount(platform: PlatformType): AccountInfo | undefined {
    return this.accounts.get(platform)
  }

  /**
   * 获取所有账号信息
   */
  getAllAccounts(): AccountInfo[] {
    return Array.from(this.accounts.values())
  }

  /**
   * 保存账号信息
   */
  saveAccount(account: AccountInfo): void {
    this.accounts.set(account.platform, account)
    this.saveAccounts()
  }

  /**
   * 删除账号信息
   */
  removeAccount(platform: PlatformType): void {
    this.accounts.delete(platform)
    this.saveAccounts()
  }

  /**
   * 检查账号是否已连接
   */
  isConnected(platform: PlatformType): boolean {
    const account = this.accounts.get(platform)
    if (!account) {
      return false
    }

    // 检查token是否过期
    if (account.expiresAt && account.expiresAt < Date.now()) {
      return false
    }

    return true
  }

  /**
   * 检查账号是否过期
   */
  isExpired(platform: PlatformType): boolean {
    const account = this.accounts.get(platform)
    if (!account || !account.expiresAt) {
      return false
    }

    return account.expiresAt < Date.now()
  }

  /**
   * 更新账号token
   */
  updateTokens(platform: PlatformType, accessToken: string, refreshToken?: string, expiresIn?: number): void {
    const account = this.accounts.get(platform)
    if (account) {
      account.accessToken = accessToken
      if (refreshToken) {
        account.refreshToken = refreshToken
      }
      if (expiresIn) {
        account.expiresAt = Date.now() + expiresIn * 1000
      }
      account.lastChecked = new Date().toISOString()
      this.saveAccounts()
    }
  }

  /**
   * 更新账号cookies
   */
  updateCookies(platform: PlatformType, cookies: string): void {
    const account = this.accounts.get(platform)
    if (account) {
      account.cookies = cookies
      account.lastChecked = new Date().toISOString()
      this.saveAccounts()
    }
  }

  /**
   * 清除指定平台的认证信息
   */
  clearAuth(platform: PlatformType): void {
    const account = this.accounts.get(platform)
    if (account) {
      account.accessToken = undefined
      account.refreshToken = undefined
      account.cookies = undefined
      account.expiresAt = undefined
      this.saveAccounts()
    }
  }

  /**
   * 生成账号ID
   */
  generateAccountId(platform: PlatformType): string {
    return `${platform}_${Date.now()}`
  }
}

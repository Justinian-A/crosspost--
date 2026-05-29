import { ipcMain } from 'electron'
import { PlatformType, AuthResult } from '../../shared/types'
import { AuthService, AuthFactory } from '../services'

/**
 * 注册账号认证相关的IPC处理器
 */
export function registerAuthIPC(): void {
  const authService = AuthService.getInstance()

  // 获取所有账号
  ipcMain.handle('auth:getAllAccounts', () => {
    return authService.getAllAccounts()
  })

  // 获取指定平台账号
  ipcMain.handle('auth:getAccount', (_, platform: PlatformType) => {
    return authService.getAccount(platform)
  })

  // 检查指定平台是否已连接
  ipcMain.handle('auth:isConnected', (_, platform: PlatformType) => {
    return authService.isConnected(platform)
  })

  // 开始认证流程
  ipcMain.handle('auth:authenticate', async (_, platform: PlatformType): Promise<AuthResult> => {
    try {
      const handler = AuthFactory.getHandler(platform)
      return await handler.authenticate()
    } catch (error) {
      return {
        success: false,
        platform,
        error: error instanceof Error ? error.message : '认证失败'
      }
    }
  })

  // 检查认证状态
  ipcMain.handle('auth:checkAuth', async (_, platform: PlatformType): Promise<boolean> => {
    try {
      const handler = AuthFactory.getHandler(platform)
      return await handler.checkAuth()
    } catch {
      return false
    }
  })

  // 登出
  ipcMain.handle('auth:logout', async (_, platform: PlatformType): Promise<void> => {
    try {
      const handler = AuthFactory.getHandler(platform)
      await handler.logout()
    } catch (error) {
      console.error('Logout failed:', error)
    }
  })

  // 删除账号
  ipcMain.handle('auth:removeAccount', (_, platform: PlatformType) => {
    authService.removeAccount(platform)
  })
}

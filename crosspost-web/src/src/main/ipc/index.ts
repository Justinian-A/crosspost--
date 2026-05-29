import { ipcMain, app } from 'electron'
import { registerAuthIPC } from './auth'
import { registerPublishIPC } from './publish'
import { registerDatabaseIPC } from './database'

// 获取应用版本
ipcMain.handle('get-version', () => {
  return app.getVersion()
})

// 获取系统平台
ipcMain.handle('get-platform', () => {
  return process.platform
})

// 注册所有IPC处理器
registerAuthIPC()
registerPublishIPC()
registerDatabaseIPC()

// 在这里添加更多的IPC处理器
// 例如：文件操作、数据库操作、平台API调用等

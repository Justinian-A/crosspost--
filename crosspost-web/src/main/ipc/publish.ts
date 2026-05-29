import { ipcMain } from 'electron'
import { UnifiedContent, PlatformType } from '../../shared/types'
import { PublishService } from '../services'

/**
 * 注册发布相关的IPC处理器
 */
export function registerPublishIPC(): void {
  const publishService = PublishService.getInstance()

  // 创建发布任务
  ipcMain.handle(
    'publish:createTask',
    (
      _,
      content: UnifiedContent,
      platforms: PlatformType[],
      mode: 'simulate' | 'real' = 'simulate'
    ) => {
      const task = publishService.createTask(content, platforms, mode)
      return {
        id: task.id,
        status: task.status,
        createdAt: task.createdAt
      }
    }
  )

  // 获取任务状态
  ipcMain.handle('publish:getTask', (_, taskId: string) => {
    const task = publishService.getTask(taskId)
    if (!task) {
      return null
    }

    // 转换Map为普通对象
    return {
      ...task,
      results: Object.fromEntries(task.results)
    }
  })

  // 获取所有任务
  ipcMain.handle('publish:getAllTasks', () => {
    const tasks = publishService.getAllTasks()
    return tasks.map((task) => ({
      ...task,
      results: Object.fromEntries(task.results)
    }))
  })

  // 取消任务
  ipcMain.handle('publish:cancelTask', (_, taskId: string) => {
    return publishService.cancelTask(taskId)
  })

  // 清除已完成任务
  ipcMain.handle('publish:clearCompleted', () => {
    publishService.clearCompletedTasks()
  })
}

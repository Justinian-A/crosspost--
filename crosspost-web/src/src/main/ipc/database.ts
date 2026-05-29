import { ipcMain } from 'electron'
import { DatabaseService, Draft, PublishRecord } from '../services'

/**
 * 注册数据库相关的IPC处理器
 */
export function registerDatabaseIPC(): void {
  const db = DatabaseService.getInstance()

  // ==================== 草稿操作 ====================

  // 创建草稿
  ipcMain.handle('db:createDraft', (_, draft: Draft) => {
    db.createDraft(draft)
    return draft
  })

  // 更新草稿
  ipcMain.handle('db:updateDraft', (_, id: string, updates: Partial<Draft>) => {
    db.updateDraft(id, updates)
    return db.getDraft(id)
  })

  // 获取草稿
  ipcMain.handle('db:getDraft', (_, id: string) => {
    return db.getDraft(id)
  })

  // 获取所有草稿
  ipcMain.handle('db:getAllDrafts', () => {
    return db.getAllDrafts()
  })

  // 删除草稿
  ipcMain.handle('db:deleteDraft', (_, id: string) => {
    db.deleteDraft(id)
    return true
  })

  // ==================== 发布历史操作 ====================

  // 创建发布记录
  ipcMain.handle('db:createPublishRecord', (_, record: PublishRecord) => {
    db.createPublishRecord(record)
    return record
  })

  // 更新发布记录
  ipcMain.handle('db:updatePublishRecord', (_, id: string, updates: Partial<PublishRecord>) => {
    db.updatePublishRecord(id, updates)
    return db.getPublishRecord(id)
  })

  // 获取发布记录
  ipcMain.handle('db:getPublishRecord', (_, id: string) => {
    return db.getPublishRecord(id)
  })

  // 获取所有发布记录
  ipcMain.handle('db:getAllPublishRecords', () => {
    return db.getAllPublishRecords()
  })

  // 获取指定草稿的发布记录
  ipcMain.handle('db:getPublishRecordsByDraft', (_, draftId: string) => {
    return db.getPublishRecordsByDraft(draftId)
  })

  // 删除发布记录
  ipcMain.handle('db:deletePublishRecord', (_, id: string) => {
    db.deletePublishRecord(id)
    return true
  })

  // 清空发布历史
  ipcMain.handle('db:clearPublishHistory', () => {
    db.clearPublishHistory()
    return true
  })
}

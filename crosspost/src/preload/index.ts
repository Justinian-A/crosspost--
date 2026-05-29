import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 自定义API
const api = {
  // 获取应用版本
  getVersion: () => ipcRenderer.invoke('get-version'),
  // 获取系统平台
  getPlatform: () => ipcRenderer.invoke('get-platform'),

  // 账号认证相关
  auth: {
    // 获取所有账号
    getAllAccounts: () => ipcRenderer.invoke('auth:getAllAccounts'),
    // 获取指定平台账号
    getAccount: (platform: string) => ipcRenderer.invoke('auth:getAccount', platform),
    // 检查指定平台是否已连接
    isConnected: (platform: string) => ipcRenderer.invoke('auth:isConnected', platform),
    // 开始认证流程
    authenticate: (platform: string) => ipcRenderer.invoke('auth:authenticate', platform),
    // 检查认证状态
    checkAuth: (platform: string) => ipcRenderer.invoke('auth:checkAuth', platform),
    // 登出
    logout: (platform: string) => ipcRenderer.invoke('auth:logout', platform),
    // 删除账号
    removeAccount: (platform: string) => ipcRenderer.invoke('auth:removeAccount', platform)
  },

  // 发布相关
  publish: {
    // 创建发布任务
    createTask: (content: any, platforms: string[], mode: 'simulate' | 'real' = 'simulate') =>
      ipcRenderer.invoke('publish:createTask', content, platforms, mode),
    // 获取任务状态
    getTask: (taskId: string) => ipcRenderer.invoke('publish:getTask', taskId),
    // 获取所有任务
    getAllTasks: () => ipcRenderer.invoke('publish:getAllTasks'),
    // 取消任务
    cancelTask: (taskId: string) => ipcRenderer.invoke('publish:cancelTask', taskId),
    // 清除已完成任务
    clearCompleted: () => ipcRenderer.invoke('publish:clearCompleted')
  },

  // 数据库相关
  db: {
    // 草稿操作
    createDraft: (draft: any) => ipcRenderer.invoke('db:createDraft', draft),
    updateDraft: (id: string, updates: any) => ipcRenderer.invoke('db:updateDraft', id, updates),
    getDraft: (id: string) => ipcRenderer.invoke('db:getDraft', id),
    getAllDrafts: () => ipcRenderer.invoke('db:getAllDrafts'),
    deleteDraft: (id: string) => ipcRenderer.invoke('db:deleteDraft', id),

    // 发布历史操作
    createPublishRecord: (record: any) => ipcRenderer.invoke('db:createPublishRecord', record),
    updatePublishRecord: (id: string, updates: any) =>
      ipcRenderer.invoke('db:updatePublishRecord', id, updates),
    getPublishRecord: (id: string) => ipcRenderer.invoke('db:getPublishRecord', id),
    getAllPublishRecords: () => ipcRenderer.invoke('db:getAllPublishRecords'),
    getPublishRecordsByDraft: (draftId: string) =>
      ipcRenderer.invoke('db:getPublishRecordsByDraft', draftId),
    deletePublishRecord: (id: string) => ipcRenderer.invoke('db:deletePublishRecord', id),
    clearPublishHistory: () => ipcRenderer.invoke('db:clearPublishHistory')
  }
}

// 使用contextBridge安全地暴露API到渲染进程
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (定义在d.ts中)
  window.electron = electronAPI
  // @ts-ignore (定义在d.ts中)
  window.api = api
}

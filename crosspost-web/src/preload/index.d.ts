import { ElectronAPI } from '@electron-toolkit/preload'

interface AuthAPI {
  getAllAccounts: () => Promise<any[]>
  getAccount: (platform: string) => Promise<any>
  isConnected: (platform: string) => Promise<boolean>
  authenticate: (platform: string) => Promise<any>
  checkAuth: (platform: string) => Promise<boolean>
  logout: (platform: string) => Promise<void>
  removeAccount: (platform: string) => Promise<void>
}

interface PublishAPI {
  createTask: (content: any, platforms: string[], mode?: 'simulate' | 'real') => Promise<any>
  getTask: (taskId: string) => Promise<any>
  getAllTasks: () => Promise<any[]>
  cancelTask: (taskId: string) => Promise<boolean>
  clearCompleted: () => Promise<void>
}

interface DatabaseAPI {
  // 草稿操作
  createDraft: (draft: any) => Promise<any>
  updateDraft: (id: string, updates: any) => Promise<any>
  getDraft: (id: string) => Promise<any>
  getAllDrafts: () => Promise<any[]>
  deleteDraft: (id: string) => Promise<boolean>

  // 发布历史操作
  createPublishRecord: (record: any) => Promise<any>
  updatePublishRecord: (id: string, updates: any) => Promise<any>
  getPublishRecord: (id: string) => Promise<any>
  getAllPublishRecords: () => Promise<any[]>
  getPublishRecordsByDraft: (draftId: string) => Promise<any[]>
  deletePublishRecord: (id: string) => Promise<boolean>
  clearPublishHistory: () => Promise<boolean>
}

interface API {
  getVersion: () => Promise<string>
  getPlatform: () => Promise<string>
  auth: AuthAPI
  publish: PublishAPI
  db: DatabaseAPI
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}

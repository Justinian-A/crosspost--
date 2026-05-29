/**
 * 模拟API服务
 * 用于Web版本测试，模拟Electron IPC通信
 */

// 模拟数据库存储
const storage = {
  drafts: [] as any[],
  publishRecords: [] as any[],
  accounts: [
    { id: '1', platform: 'wechat', name: '公众号', isConnected: false },
    { id: '2', platform: 'zhihu', name: '知乎', isConnected: false },
    { id: '3', platform: 'bilibili', name: 'B站', isConnected: false },
    { id: '4', platform: 'xiaohongshu', name: '小红书', isConnected: false }
  ]
}

// 从localStorage加载数据
const loadData = () => {
  try {
    const savedDrafts = localStorage.getItem('crosspost_drafts')
    const savedRecords = localStorage.getItem('crosspost_records')
    if (savedDrafts) storage.drafts = JSON.parse(savedDrafts)
    if (savedRecords) storage.publishRecords = JSON.parse(savedRecords)
  } catch (e) {
    console.error('Failed to load data:', e)
  }
}

// 保存数据到localStorage
const saveData = () => {
  try {
    localStorage.setItem('crosspost_drafts', JSON.stringify(storage.drafts))
    localStorage.setItem('crosspost_records', JSON.stringify(storage.publishRecords))
  } catch (e) {
    console.error('Failed to save data:', e)
  }
}

// 初始化加载
loadData()

// 模拟API
export const mockApi = {
  // 应用信息
  getVersion: () => Promise.resolve('1.0.0-web'),
  getPlatform: () => Promise.resolve('web'),

  // 账号认证
  auth: {
    getAllAccounts: () => Promise.resolve(storage.accounts),
    getAccount: (platform: string) =>
      Promise.resolve(storage.accounts.find((a) => a.platform === platform)),
    isConnected: (platform: string) =>
      Promise.resolve(storage.accounts.find((a) => a.platform === platform)?.isConnected || false),
    authenticate: async (platform: string) => {
      // 模拟登录延迟
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const account = storage.accounts.find((a) => a.platform === platform)
      if (account) {
        account.isConnected = true
        return { success: true, platform, userName: '测试用户' }
      }
      return { success: false, platform, error: '平台不存在' }
    },
    checkAuth: (platform: string) =>
      Promise.resolve(storage.accounts.find((a) => a.platform === platform)?.isConnected || false),
    logout: async (platform: string) => {
      const account = storage.accounts.find((a) => a.platform === platform)
      if (account) {
        account.isConnected = false
      }
    },
    removeAccount: (platform: string) => {
      const account = storage.accounts.find((a) => a.platform === platform)
      if (account) {
        account.isConnected = false
      }
    }
  },

  // 发布
  publish: {
    createTask: async (content: any, platforms: string[], mode: string = 'simulate') => {
      const task = {
        id: `task_${Date.now()}`,
        content,
        platforms,
        mode,
        status: 'pending',
        results: {},
        createdAt: new Date().toISOString()
      }

      // 模拟发布过程
      setTimeout(async () => {
        task.status = 'publishing'

        for (const platform of platforms) {
          await new Promise((resolve) => setTimeout(resolve, 500))
          task.results[platform] = {
            success: true,
            platform,
            url: `https://example.com/${platform}/post-${Date.now()}`,
            publishedAt: new Date().toISOString()
          }
        }

        task.status = 'success'
        task.completedAt = new Date().toISOString()

        // 保存发布记录
        for (const platform of platforms) {
          storage.publishRecords.unshift({
            id: `record_${task.id}_${platform}`,
            platform,
            title: content.title,
            status: 'success',
            mode,
            result: task.results[platform],
            createdAt: new Date().toISOString(),
            publishedAt: new Date().toISOString()
          })
        }
        saveData()
      }, 100)

      return task
    },
    getTask: (taskId: string) => Promise.resolve(null),
    getAllTasks: () => Promise.resolve([]),
    cancelTask: () => Promise.resolve(true),
    clearCompleted: () => Promise.resolve()
  },

  // 数据库
  db: {
    // 草稿操作
    createDraft: async (draft: any) => {
      storage.drafts.unshift(draft)
      saveData()
      return draft
    },
    updateDraft: async (id: string, updates: any) => {
      const index = storage.drafts.findIndex((d) => d.id === id)
      if (index >= 0) {
        storage.drafts[index] = { ...storage.drafts[index], ...updates }
        saveData()
        return storage.drafts[index]
      }
      return null
    },
    getDraft: (id: string) => Promise.resolve(storage.drafts.find((d) => d.id === id)),
    getAllDrafts: () => Promise.resolve(storage.drafts),
    deleteDraft: async (id: string) => {
      storage.drafts = storage.drafts.filter((d) => d.id !== id)
      saveData()
      return true
    },

    // 发布历史操作
    createPublishRecord: async (record: any) => {
      storage.publishRecords.unshift(record)
      saveData()
      return record
    },
    updatePublishRecord: async (id: string, updates: any) => {
      const index = storage.publishRecords.findIndex((r) => r.id === id)
      if (index >= 0) {
        storage.publishRecords[index] = { ...storage.publishRecords[index], ...updates }
        saveData()
        return storage.publishRecords[index]
      }
      return null
    },
    getPublishRecord: (id: string) =>
      Promise.resolve(storage.publishRecords.find((r) => r.id === id)),
    getAllPublishRecords: () => Promise.resolve(storage.publishRecords),
    getPublishRecordsByDraft: (draftId: string) =>
      Promise.resolve(storage.publishRecords.filter((r) => r.draftId === draftId)),
    deletePublishRecord: async (id: string) => {
      storage.publishRecords = storage.publishRecords.filter((r) => r.id !== id)
      saveData()
      return true
    },
    clearPublishHistory: async () => {
      storage.publishRecords = []
      saveData()
      return true
    }
  }
}

// 检查是否在Electron环境中
export const isElectron = () => {
  return window.electron !== undefined
}

// 获取API
export const getApi = () => {
  if (isElectron()) {
    return window.api
  }
  return mockApi
}

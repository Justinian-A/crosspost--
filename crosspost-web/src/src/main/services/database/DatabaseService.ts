import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

/**
 * 数据库服务
 * 使用SQLite存储草稿、发布历史等数据
 */
export class DatabaseService {
  private static instance: DatabaseService
  private db: Database.Database

  private constructor() {
    // 获取应用数据目录
    const userDataPath = app.getPath('userData')
    const dbDir = join(userDataPath, 'database')

    // 确保目录存在
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true })
    }

    // 创建数据库连接
    const dbPath = join(dbDir, 'crosspost.db')
    this.db = new Database(dbPath)

    // 启用WAL模式（提高性能）
    this.db.pragma('journal_mode = WAL')

    // 初始化数据库表
    this.initTables()
  }

  /**
   * 获取单例实例
   */
  static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService()
    }
    return DatabaseService.instance
  }

  /**
   * 初始化数据库表
   */
  private initTables(): void {
    // 草稿表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS drafts (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL DEFAULT '',
        content TEXT NOT NULL DEFAULT '',
        format TEXT NOT NULL DEFAULT 'richtext',
        cover_image TEXT,
        summary TEXT,
        tags TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)

    // 发布历史表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS publish_history (
        id TEXT PRIMARY KEY,
        draft_id TEXT,
        platform TEXT NOT NULL,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        mode TEXT NOT NULL DEFAULT 'simulate',
        result TEXT,
        error TEXT,
        created_at TEXT NOT NULL,
        published_at TEXT,
        FOREIGN KEY (draft_id) REFERENCES drafts(id)
      )
    `)

    // 平台配置表
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS platform_config (
        platform TEXT PRIMARY KEY,
        config TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `)
  }

  // ==================== 草稿操作 ====================

  /**
   * 创建草稿
   */
  createDraft(draft: Draft): void {
    const stmt = this.db.prepare(`
      INSERT INTO drafts (id, title, content, format, cover_image, summary, tags, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      draft.id,
      draft.title,
      draft.content,
      draft.format,
      draft.coverImage,
      draft.summary,
      JSON.stringify(draft.tags),
      draft.createdAt,
      draft.updatedAt
    )
  }

  /**
   * 更新草稿
   */
  updateDraft(id: string, updates: Partial<Draft>): void {
    const fields: string[] = []
    const values: any[] = []

    if (updates.title !== undefined) {
      fields.push('title = ?')
      values.push(updates.title)
    }
    if (updates.content !== undefined) {
      fields.push('content = ?')
      values.push(updates.content)
    }
    if (updates.format !== undefined) {
      fields.push('format = ?')
      values.push(updates.format)
    }
    if (updates.coverImage !== undefined) {
      fields.push('cover_image = ?')
      values.push(updates.coverImage)
    }
    if (updates.summary !== undefined) {
      fields.push('summary = ?')
      values.push(updates.summary)
    }
    if (updates.tags !== undefined) {
      fields.push('tags = ?')
      values.push(JSON.stringify(updates.tags))
    }

    fields.push('updated_at = ?')
    values.push(new Date().toISOString())
    values.push(id)

    const stmt = this.db.prepare(`
      UPDATE drafts SET ${fields.join(', ')} WHERE id = ?
    `)

    stmt.run(...values)
  }

  /**
   * 获取草稿
   */
  getDraft(id: string): Draft | null {
    const stmt = this.db.prepare('SELECT * FROM drafts WHERE id = ?')
    const row = stmt.get(id) as any

    if (!row) {
      return null
    }

    return this.rowToDraft(row)
  }

  /**
   * 获取所有草稿
   */
  getAllDrafts(): Draft[] {
    const stmt = this.db.prepare('SELECT * FROM drafts ORDER BY updated_at DESC')
    const rows = stmt.all() as any[]

    return rows.map((row) => this.rowToDraft(row))
  }

  /**
   * 删除草稿
   */
  deleteDraft(id: string): void {
    const stmt = this.db.prepare('DELETE FROM drafts WHERE id = ?')
    stmt.run(id)
  }

  // ==================== 发布历史操作 ====================

  /**
   * 创建发布记录
   */
  createPublishRecord(record: PublishRecord): void {
    const stmt = this.db.prepare(`
      INSERT INTO publish_history (id, draft_id, platform, title, status, mode, result, error, created_at, published_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    stmt.run(
      record.id,
      record.draftId,
      record.platform,
      record.title,
      record.status,
      record.mode,
      JSON.stringify(record.result),
      record.error,
      record.createdAt,
      record.publishedAt
    )
  }

  /**
   * 更新发布记录
   */
  updatePublishRecord(id: string, updates: Partial<PublishRecord>): void {
    const fields: string[] = []
    const values: any[] = []

    if (updates.status !== undefined) {
      fields.push('status = ?')
      values.push(updates.status)
    }
    if (updates.result !== undefined) {
      fields.push('result = ?')
      values.push(JSON.stringify(updates.result))
    }
    if (updates.error !== undefined) {
      fields.push('error = ?')
      values.push(updates.error)
    }
    if (updates.publishedAt !== undefined) {
      fields.push('published_at = ?')
      values.push(updates.publishedAt)
    }

    values.push(id)

    const stmt = this.db.prepare(`
      UPDATE publish_history SET ${fields.join(', ')} WHERE id = ?
    `)

    stmt.run(...values)
  }

  /**
   * 获取发布记录
   */
  getPublishRecord(id: string): PublishRecord | null {
    const stmt = this.db.prepare('SELECT * FROM publish_history WHERE id = ?')
    const row = stmt.get(id) as any

    if (!row) {
      return null
    }

    return this.rowToPublishRecord(row)
  }

  /**
   * 获取所有发布记录
   */
  getAllPublishRecords(): PublishRecord[] {
    const stmt = this.db.prepare('SELECT * FROM publish_history ORDER BY created_at DESC')
    const rows = stmt.all() as any[]

    return rows.map((row) => this.rowToPublishRecord(row))
  }

  /**
   * 获取指定草稿的发布记录
   */
  getPublishRecordsByDraft(draftId: string): PublishRecord[] {
    const stmt = this.db.prepare(
      'SELECT * FROM publish_history WHERE draft_id = ? ORDER BY created_at DESC'
    )
    const rows = stmt.all(draftId) as any[]

    return rows.map((row) => this.rowToPublishRecord(row))
  }

  /**
   * 删除发布记录
   */
  deletePublishRecord(id: string): void {
    const stmt = this.db.prepare('DELETE FROM publish_history WHERE id = ?')
    stmt.run(id)
  }

  /**
   * 清空发布历史
   */
  clearPublishHistory(): void {
    this.db.exec('DELETE FROM publish_history')
  }

  // ==================== 辅助方法 ====================

  /**
   * 将数据库行转换为Draft对象
   */
  private rowToDraft(row: any): Draft {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      format: row.format,
      coverImage: row.cover_image,
      summary: row.summary,
      tags: row.tags ? JSON.parse(row.tags) : [],
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }
  }

  /**
   * 将数据库行转换为PublishRecord对象
   */
  private rowToPublishRecord(row: any): PublishRecord {
    return {
      id: row.id,
      draftId: row.draft_id,
      platform: row.platform,
      title: row.title,
      status: row.status,
      mode: row.mode,
      result: row.result ? JSON.parse(row.result) : undefined,
      error: row.error,
      createdAt: row.created_at,
      publishedAt: row.published_at
    }
  }

  /**
   * 关闭数据库连接
   */
  close(): void {
    this.db.close()
  }
}

// 类型定义
export interface Draft {
  id: string
  title: string
  content: string
  format: 'richtext' | 'markdown'
  coverImage?: string
  summary?: string
  tags?: string[]
  createdAt: string
  updatedAt: string
}

export interface PublishRecord {
  id: string
  draftId?: string
  platform: string
  title: string
  status: 'pending' | 'converting' | 'publishing' | 'success' | 'failed'
  mode: 'simulate' | 'real'
  result?: any
  error?: string
  createdAt: string
  publishedAt?: string
}

import { useState, useEffect, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../stores/hooks'
import { setTitle, setContent, setFormat, markSaved } from '../stores/slices/editorSlice'
import { EditorContainer } from '../components/Editor'
import { FormatChecker } from '../components/Validation'
import { DraftList } from '../components/Draft'
import { getApi } from '../utils'

function Editor(): JSX.Element {
  const dispatch = useAppDispatch()
  const { title, content, format, isDirty, lastSaved } = useAppSelector((state) => state.editor)

  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null)
  const [showDrafts, setShowDrafts] = useState(false)
  const [drafts, setDrafts] = useState<any[]>([])

  // 加载草稿列表
  useEffect(() => {
    loadDrafts()
  }, [])

  // 自动保存（每30秒）
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (isDirty && title.trim()) {
        handleSaveDraft()
      }
    }, 30000)

    return () => clearInterval(autoSaveInterval)
  }, [isDirty, title, content, format])

  const loadDrafts = async () => {
    try {
      const allDrafts = await getApi().db.getAllDrafts()
      setDrafts(allDrafts)
    } catch (error) {
      console.error('Failed to load drafts:', error)
    }
  }

  const handleTitleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(setTitle(e.target.value))
    },
    [dispatch]
  )

  const handleSaveDraft = async () => {
    try {
      const now = new Date().toISOString()

      if (currentDraftId) {
        // 更新现有草稿
        await getApi().db.updateDraft(currentDraftId, {
          title,
          content,
          format,
          updatedAt: now
        })
      } else {
        // 创建新草稿
        const newDraft = {
          id: `draft_${Date.now()}`,
          title,
          content,
          format,
          createdAt: now,
          updatedAt: now
        }

        await getApi().db.createDraft(newDraft)
        setCurrentDraftId(newDraft.id)
      }

      dispatch(markSaved())
      await loadDrafts()
    } catch (error) {
      console.error('Failed to save draft:', error)
      alert('保存失败')
    }
  }

  const handleNewDraft = () => {
    setCurrentDraftId(null)
    dispatch(setTitle(''))
    dispatch(setContent(''))
    dispatch(setFormat('richtext'))
  }

  const handleLoadDraft = async (draftId: string) => {
    try {
      const draft = await getApi().db.getDraft(draftId)
      if (draft) {
        setCurrentDraftId(draft.id)
        dispatch(setTitle(draft.title))
        dispatch(setContent(draft.content))
        dispatch(setFormat(draft.format))
        setShowDrafts(false)
      }
    } catch (error) {
      console.error('Failed to load draft:', error)
    }
  }

  const handleDeleteDraft = async (draftId: string) => {
    if (!confirm('确定要删除这个草稿吗？')) {
      return
    }

    try {
      await getApi().db.deleteDraft(draftId)
      await loadDrafts()

      if (currentDraftId === draftId) {
        handleNewDraft()
      }
    } catch (error) {
      console.error('Failed to delete draft:', error)
    }
  }

  const handlePreview = () => {
    // TODO: 打开预览窗口
    alert('预览功能开发中...')
  }

  return (
    <div className="h-full flex flex-col">
      {/* 顶部工具栏 */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-800">内容编辑</h2>
          <button
            onClick={() => setShowDrafts(!showDrafts)}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            {showDrafts ? '隐藏草稿' : '显示草稿'}
          </button>
        </div>
        <div className="flex items-center space-x-3">
          {lastSaved && (
            <span className="text-sm text-gray-500">
              上次保存：{new Date(lastSaved).toLocaleTimeString()}
            </span>
          )}
          <button
            onClick={handleNewDraft}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            新建草稿
          </button>
          <button
            onClick={handleSaveDraft}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            保存草稿
          </button>
          <button
            onClick={handlePreview}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            预览发布
          </button>
        </div>
      </header>

      {/* 主内容区 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 草稿列表侧边栏 */}
        {showDrafts && (
          <aside className="w-64 bg-white border-r border-gray-200 overflow-auto">
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">草稿列表</h3>
              {drafts.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">暂无草稿</p>
              ) : (
                <div className="space-y-2">
                  {drafts.map((draft) => (
                    <div
                      key={draft.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        currentDraftId === draft.id
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-gray-50 border border-transparent'
                      }`}
                      onClick={() => handleLoadDraft(draft.id)}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-800 truncate">
                          {draft.title || '无标题'}
                        </h4>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteDraft(draft.id)
                          }}
                          className="text-gray-400 hover:text-red-500"
                        >
                          ×
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(draft.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* 编辑区域 */}
        <div className="flex-1 p-6 overflow-auto">
          <div className="max-w-4xl mx-auto">
            {/* 标题输入 */}
            <input
              type="text"
              value={title}
              onChange={handleTitleChange}
              placeholder="输入标题..."
              className="w-full text-3xl font-bold text-gray-900 border-none outline-none placeholder-gray-400 mb-6"
            />

            {/* 内容编辑器 */}
            <EditorContainer />

            {/* 格式检查 */}
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">格式检查</h3>
              <FormatChecker />
            </div>

            {/* 底部信息 */}
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
              <span>{isDirty ? '有未保存的更改' : '所有更改已保存'}</span>
              <span>格式：{format === 'richtext' ? '富文本' : 'Markdown'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Editor

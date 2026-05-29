import { useState, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../stores/hooks'
import {
  togglePlatform,
  setCoverImage,
  setSummary,
  setTags,
  setIsPublishing
} from '../stores/slices/publishSlice'
import { PLATFORMS } from '../../shared/constants'
import { getApi } from '../utils'

interface PublishTask {
  id: string
  status: string
  platforms: string[]
  mode: string
  results: Record<string, any>
  createdAt: string
  completedAt?: string
}

function Publish(): JSX.Element {
  const dispatch = useAppDispatch()
  const { selectedPlatforms, isPublishing, summary, tags } = useAppSelector(
    (state) => state.publish
  )
  const { title, content } = useAppSelector((state) => state.editor)

  const [publishMode, setPublishMode] = useState<'simulate' | 'real'>('simulate')
  const [tasks, setTasks] = useState<PublishTask[]>([])
  const [publishHistory, setPublishHistory] = useState<any[]>([])
  const [tagInput, setTagInput] = useState('')

  useEffect(() => {
    loadTasks()
    loadPublishHistory()
  }, [])

  const loadTasks = async () => {
    try {
      const allTasks = await getApi().publish.getAllTasks()
      setTasks(allTasks)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    }
  }

  const loadPublishHistory = async () => {
    try {
      const records = await getApi().db.getAllPublishRecords()
      setPublishHistory(records)
    } catch (error) {
      console.error('Failed to load publish history:', error)
    }
  }

  const handleTogglePlatform = (platform: string) => {
    dispatch(togglePlatform(platform as any))
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      dispatch(setTags([...tags, tagInput.trim()]))
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    dispatch(setTags(tags.filter((t) => t !== tag)))
  }

  const handlePublish = async () => {
    if (selectedPlatforms.length === 0) {
      alert('请至少选择一个发布平台')
      return
    }

    if (!title.trim()) {
      alert('请输入标题')
      return
    }

    if (!content.trim()) {
      alert('请输入内容')
      return
    }

    dispatch(setIsPublishing(true))

    try {
      const task = await getApi().publish.createTask(
        {
          title,
          content,
          format: 'richtext',
          summary,
          tags,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        },
        selectedPlatforms,
        publishMode
      )

      // 为每个平台创建发布记录
      for (const platform of selectedPlatforms) {
        await getApi().db.createPublishRecord({
          id: `record_${task.id}_${platform}`,
          draftId: null,
          platform,
          title,
          status: 'pending',
          mode: publishMode,
          createdAt: new Date().toISOString()
        })
      }

      // 轮询任务状态
      const pollInterval = setInterval(async () => {
        const updatedTask = await getApi().publish.getTask(task.id)

        if (updatedTask) {
          setTasks((prev) => {
            const index = prev.findIndex((t) => t.id === task.id)
            if (index >= 0) {
              const newTasks = [...prev]
              newTasks[index] = updatedTask
              return newTasks
            }
            return [...prev, updatedTask]
          })

          // 更新数据库中的发布记录
          if (updatedTask.results) {
            for (const [platform, result] of Object.entries(updatedTask.results)) {
              const recordId = `record_${task.id}_${platform}`
              await getApi().db.updatePublishRecord(recordId, {
                status: result.success ? 'success' : 'failed',
                result,
                error: result.error,
                publishedAt: result.publishedAt
              })
            }
          }

          if (updatedTask.status === 'success' || updatedTask.status === 'failed') {
            clearInterval(pollInterval)
            dispatch(setIsPublishing(false))
            await loadPublishHistory()

            if (updatedTask.status === 'success') {
              alert('发布成功！')
            } else {
              alert('发布完成，但部分平台失败')
            }
          }
        }
      }, 1000)
    } catch (error) {
      dispatch(setIsPublishing(false))
      alert(`发布失败：${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-600 bg-green-50'
      case 'failed':
        return 'text-red-600 bg-red-50'
      case 'publishing':
      case 'converting':
        return 'text-blue-600 bg-blue-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return '等待中'
      case 'converting':
        return '转换中'
      case 'publishing':
        return '发布中'
      case 'success':
        return '成功'
      case 'failed':
        return '失败'
      default:
        return status
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* 顶部工具栏 */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <h2 className="text-lg font-semibold text-gray-800">发布管理</h2>
        <div className="flex items-center space-x-3">
          <select
            value={publishMode}
            onChange={(e) => setPublishMode(e.target.value as 'simulate' | 'real')}
            className="px-3 py-2 text-sm border border-gray-300 rounded-lg"
          >
            <option value="simulate">模拟发布</option>
            <option value="real">真实发布</option>
          </select>
          <button
            onClick={handlePublish}
            disabled={isPublishing || selectedPlatforms.length === 0}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPublishing ? '发布中...' : '一键发布'}
          </button>
        </div>
      </header>

      {/* 发布内容 */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto">
          {/* 平台选择 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">选择发布平台</h3>
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(PLATFORMS).map(([platformId, platform]) => (
                <label
                  key={platformId}
                  className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                    selectedPlatforms.includes(platformId as any)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedPlatforms.includes(platformId as any)}
                    onChange={() => handleTogglePlatform(platformId)}
                    className="mr-3"
                  />
                  <span className="mr-2">{platform.icon}</span>
                  <span>{platform.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 发布配置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">发布配置</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">封面图</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-400 transition-colors">
                  <p className="text-gray-500">点击或拖拽上传封面图</p>
                  <p className="text-sm text-gray-400 mt-1">支持 JPG、PNG 格式</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">摘要</label>
                <textarea
                  value={summary}
                  onChange={(e) => dispatch(setSummary(e.target.value))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 h-20"
                  placeholder="输入内容摘要..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">标签</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="输入标签，按回车添加..."
                  />
                  <button
                    onClick={handleAddTag}
                    className="px-4 py-2 text-sm bg-gray-100 rounded-lg hover:bg-gray-200"
                  >
                    添加
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm flex items-center"
                      >
                        {tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-2 text-blue-400 hover:text-blue-600"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 发布历史 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-md font-semibold text-gray-800">发布历史</h3>
              <button
                onClick={async () => {
                  await getApi().db.clearPublishHistory()
                  await loadPublishHistory()
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                清空历史
              </button>
            </div>

            {publishHistory.length === 0 ? (
              <p className="text-gray-500 text-center py-8">暂无发布记录</p>
            ) : (
              <div className="space-y-3">
                {publishHistory.map((record) => {
                  const platformConfig = PLATFORMS[record.platform as keyof typeof PLATFORMS]

                  return (
                    <div key={record.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-1 text-xs rounded-full ${getStatusColor(record.status)}`}
                          >
                            {getStatusText(record.status)}
                          </span>
                          <span className="text-sm font-medium text-gray-800">
                            {platformConfig?.icon} {platformConfig?.name}
                          </span>
                          <span className="text-sm text-gray-500">
                            {record.mode === 'simulate' ? '模拟' : '真实'}
                          </span>
                        </div>
                        <span className="text-sm text-gray-400">
                          {new Date(record.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 truncate">{record.title}</p>
                      {record.result?.url && (
                        <a
                          href={record.result.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-500 hover:underline mt-1 inline-block"
                        >
                          查看发布结果
                        </a>
                      )}
                      {record.error && (
                        <p className="text-sm text-red-500 mt-1">错误：{record.error}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Publish

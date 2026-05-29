import { useState, useEffect } from 'react'
import { useAppSelector } from '../../stores/hooks'

interface Draft {
  id: string
  title: string
  updatedAt: string
  wordCount: number
}

function DraftList(): JSX.Element {
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // TODO: 从SQLite加载草稿列表
    // 模拟数据
    setTimeout(() => {
      setDrafts([
        { id: '1', title: '示例文章1', updatedAt: new Date().toISOString(), wordCount: 1500 },
        { id: '2', title: '示例文章2', updatedAt: new Date().toISOString(), wordCount: 800 }
      ])
      setIsLoading(false)
    }, 500)
  }, [])

  if (isLoading) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p>加载中...</p>
      </div>
    )
  }

  if (drafts.length === 0) {
    return (
      <div className="p-4 text-center text-gray-500">
        <p className="text-4xl mb-2">📄</p>
        <p>暂无草稿</p>
        <p className="text-sm mt-1">开始编写内容后会自动保存</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-gray-200">
      {drafts.map((draft) => (
        <div
          key={draft.id}
          className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
          onClick={() => {
            // TODO: 加载草稿到编辑器
            console.log('Load draft:', draft.id)
          }}
        >
          <h4 className="font-medium text-gray-800 truncate">{draft.title || '无标题'}</h4>
          <div className="flex items-center justify-between mt-2 text-sm text-gray-500">
            <span>{draft.wordCount} 字</span>
            <span>{new Date(draft.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

export default DraftList

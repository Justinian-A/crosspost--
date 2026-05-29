import { useState, useCallback } from 'react'

interface MarkdownEditorProps {
  value: string
  onChange: (content: string) => void
  placeholder?: string
}

function MarkdownEditor({ value, onChange, placeholder }: MarkdownEditorProps): JSX.Element {
  const [isPreview, setIsPreview] = useState(false)

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(e.target.value)
    },
    [onChange]
  )

  // 简单的Markdown预览渲染
  const renderPreview = (markdown: string): string => {
    let html = markdown
      // 标题
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      // 粗体和斜体
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      // 链接和图片
      .replace(/!\[(.*?)\]\((.*?)\)/gim, '<img alt="$1" src="$2" style="max-width:100%" />')
      .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2">$1</a>')
      // 代码块
      .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
      // 行内代码
      .replace(/`(.*?)`/gim, '<code>$1</code>')
      // 引用
      .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
      // 无序列表
      .replace(/^\s*[-*] (.*$)/gim, '<li>$1</li>')
      // 有序列表
      .replace(/^\s*\d+\. (.*$)/gim, '<li>$1</li>')
      // 换行
      .replace(/\n/gim, '<br />')

    return html
  }

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* 工具栏 */}
      <div className="bg-gray-50 border-b border-gray-300 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPreview(false)}
            className={`px-3 py-1 text-sm rounded ${
              !isPreview ? 'bg-white shadow-sm text-gray-800' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            编辑
          </button>
          <button
            onClick={() => setIsPreview(true)}
            className={`px-3 py-1 text-sm rounded ${
              isPreview ? 'bg-white shadow-sm text-gray-800' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            预览
          </button>
        </div>
        <div className="text-sm text-gray-500">Markdown 模式</div>
      </div>

      {/* 编辑/预览区域 */}
      <div className="min-h-[500px]">
        {isPreview ? (
          <div
            className="p-4 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
          />
        ) : (
          <textarea
            value={value}
            onChange={handleChange}
            placeholder={placeholder || '输入Markdown内容...'}
            className="w-full h-[500px] p-4 text-base leading-relaxed resize-none focus:outline-none font-mono"
            style={{ tabSize: 2 }}
          />
        )}
      </div>
    </div>
  )
}

export default MarkdownEditor

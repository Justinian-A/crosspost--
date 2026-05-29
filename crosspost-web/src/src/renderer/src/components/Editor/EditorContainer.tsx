import { useState, useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../../stores/hooks'
import { setContent, setFormat } from '../../stores/slices/editorSlice'
import RichTextEditor from './RichTextEditor'
import MarkdownEditor from './MarkdownEditor'

function EditorContainer(): JSX.Element {
  const dispatch = useAppDispatch()
  const { content, format } = useAppSelector((state) => state.editor)
  const [charCount, setCharCount] = useState(0)

  const handleContentChange = useCallback(
    (newContent: string) => {
      dispatch(setContent(newContent))
      // 计算字符数（去除HTML标签）
      const textOnly = newContent.replace(/<[^>]*>/g, '')
      setCharCount(textOnly.length)
    },
    [dispatch]
  )

  const handleFormatSwitch = useCallback(
    (newFormat: 'richtext' | 'markdown') => {
      dispatch(setFormat(newFormat))
    },
    [dispatch]
  )

  return (
    <div>
      {/* 格式切换 */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => handleFormatSwitch('richtext')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${
              format === 'richtext'
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            富文本
          </button>
          <button
            onClick={() => handleFormatSwitch('markdown')}
            className={`px-4 py-2 text-sm rounded-md transition-colors ${
              format === 'markdown'
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Markdown
          </button>
        </div>

        <div className="text-sm text-gray-500">
          字数：{charCount}
        </div>
      </div>

      {/* 编辑器 */}
      {format === 'richtext' ? (
        <RichTextEditor
          value={content}
          onChange={handleContentChange}
          placeholder="开始编写内容..."
        />
      ) : (
        <MarkdownEditor
          value={content}
          onChange={handleContentChange}
          placeholder="输入Markdown内容..."
        />
      )}
    </div>
  )
}

export default EditorContainer

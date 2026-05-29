import { useState } from 'react'
import { useAppSelector } from '../../stores/hooks'
import { PLATFORMS } from '../../../shared/constants'

type PreviewPlatform = 'wechat' | 'zhihu' | 'bilibili' | 'xiaohongshu'

interface PlatformStyle {
  maxWidth: string
  fontFamily: string
  fontSize: string
  lineHeight: string
  color: string
  backgroundColor: string
}

const platformStyles: Record<PreviewPlatform, PlatformStyle> = {
  wechat: {
    maxWidth: '375px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '16px',
    lineHeight: '1.75',
    color: '#333',
    backgroundColor: '#fff'
  },
  zhihu: {
    maxWidth: '600px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '15px',
    lineHeight: '1.6',
    color: '#1a1a1a',
    backgroundColor: '#fff'
  },
  bilibili: {
    maxWidth: '500px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#222',
    backgroundColor: '#fff'
  },
  xiaohongshu: {
    maxWidth: '375px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: '14px',
    lineHeight: '1.6',
    color: '#333',
    backgroundColor: '#fff'
  }
}

function ContentPreview(): JSX.Element {
  const { title, content } = useAppSelector((state) => state.editor)
  const [activePlatform, setActivePlatform] = useState<PreviewPlatform>('wechat')

  const currentStyle = platformStyles[activePlatform]
  const currentPlatform = PLATFORMS[activePlatform]

  return (
    <div className="h-full flex flex-col">
      {/* 平台选择标签 */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center space-x-2">
          {Object.entries(PLATFORMS).map(([key, platform]) => (
            <button
              key={key}
              onClick={() => setActivePlatform(key as PreviewPlatform)}
              className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                activePlatform === key
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {platform.icon} {platform.name}
            </button>
          ))}
        </div>
      </div>

      {/* 预览区域 */}
      <div className="flex-1 overflow-auto p-6 bg-gray-100">
        <div className="max-w-md mx-auto">
          {/* 手机外框 */}
          <div
            className="bg-white rounded-3xl shadow-xl overflow-hidden border-8 border-gray-800"
            style={{ maxWidth: currentStyle.maxWidth }}
          >
            {/* 状态栏 */}
            <div className="bg-gray-800 text-white text-xs px-4 py-2 flex items-center justify-between">
              <span>9:41</span>
              <span>{currentPlatform.name}</span>
              <span>100%</span>
            </div>

            {/* 内容预览 */}
            <div
              className="p-4 overflow-auto"
              style={{
                fontFamily: currentStyle.fontFamily,
                fontSize: currentStyle.fontSize,
                lineHeight: currentStyle.lineHeight,
                color: currentStyle.color,
                backgroundColor: currentStyle.backgroundColor,
                maxHeight: '500px'
              }}
            >
              {/* 标题 */}
              {title && <h1 className="text-xl font-bold mb-4">{title}</h1>}

              {/* 内容 */}
              <div
                className="preview-content"
                dangerouslySetInnerHTML={{ __html: content || '<p class="text-gray-400">暂无内容</p>' }}
              />
            </div>
          </div>

          {/* 平台信息 */}
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>预览效果：{currentPlatform.name}</p>
            <p className="text-xs text-gray-400 mt-1">
              最大标题长度：{currentPlatform.maxTitleLength}字 |
              最大内容长度：{currentPlatform.maxContentLength}字
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ContentPreview

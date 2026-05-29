import { useState, useEffect } from 'react'
import { useAppSelector } from '../../stores/hooks'
import { PLATFORMS } from '../../../shared/constants'

interface ValidationIssue {
  type: 'error' | 'warning'
  platform: string
  message: string
}

function FormatChecker(): JSX.Element {
  const { title, content } = useAppSelector((state) => state.editor)
  const [issues, setIssues] = useState<ValidationIssue[]>([])
  const [isChecking, setIsChecking] = useState(false)

  useEffect(() => {
    checkFormat()
  }, [title, content])

  const checkFormat = () => {
    setIsChecking(true)
    const newIssues: ValidationIssue[] = []

    // 获取纯文本内容
    const textContent = content.replace(/<[^>]*>/g, '').trim()

    // 检查各平台限制
    Object.entries(PLATFORMS).forEach(([platformId, config]) => {
      // 检查标题长度
      if (title.length > config.maxTitleLength) {
        newIssues.push({
          type: 'error',
          platform: config.name,
          message: `标题超出限制，最大${config.maxTitleLength}字，当前${title.length}字`
        })
      } else if (title.length > config.maxTitleLength * 0.8) {
        newIssues.push({
          type: 'warning',
          platform: config.name,
          message: `标题长度接近限制（${title.length}/${config.maxTitleLength}）`
        })
      }

      // 检查内容长度
      if (textContent.length > config.maxContentLength) {
        newIssues.push({
          type: 'error',
          platform: config.name,
          message: `内容超出限制，最大${config.maxContentLength}字，当前${textContent.length}字`
        })
      } else if (textContent.length > config.maxContentLength * 0.8) {
        newIssues.push({
          type: 'warning',
          platform: config.name,
          message: `内容长度接近限制（${textContent.length}/${config.maxContentLength}）`
        })
      }
    })

    // 检查图片数量
    const imageCount = (content.match(/<img/g) || []).length
    if (imageCount > 9) {
      newIssues.push({
        type: 'warning',
        platform: '通用',
        message: `图片数量较多（${imageCount}张），部分平台可能不支持`
      })
    }

    setIssues(newIssues)
    setIsChecking(false)
  }

  if (issues.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center">
          <span className="text-green-600 mr-2">✓</span>
          <span className="text-green-800 font-medium">格式检查通过</span>
        </div>
        <p className="text-green-600 text-sm mt-1">内容符合所有平台要求</p>
      </div>
    )
  }

  const errors = issues.filter((i) => i.type === 'error')
  const warnings = issues.filter((i) => i.type === 'warning')

  return (
    <div className="space-y-3">
      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <span className="text-red-600 mr-2">✗</span>
            <span className="text-red-800 font-medium">格式错误（{errors.length}）</span>
          </div>
          <ul className="space-y-1">
            {errors.map((error, index) => (
              <li key={index} className="text-red-600 text-sm flex items-start">
                <span className="mr-2">•</span>
                <span>
                  <strong>{error.platform}：</strong>
                  {error.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <span className="text-yellow-600 mr-2">⚠</span>
            <span className="text-yellow-800 font-medium">格式警告（{warnings.length}）</span>
          </div>
          <ul className="space-y-1">
            {warnings.map((warning, index) => (
              <li key={index} className="text-yellow-600 text-sm flex items-start">
                <span className="mr-2">•</span>
                <span>
                  <strong>{warning.platform}：</strong>
                  {warning.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default FormatChecker

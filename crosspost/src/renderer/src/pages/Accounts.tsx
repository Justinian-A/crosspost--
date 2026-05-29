import { useState, useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../stores/hooks'
import { setAccountConnected } from '../stores/slices/accountSlice'
import { PLATFORMS } from '../../shared/constants'
import { getApi } from '../utils'

interface AccountStatus {
  platform: string
  name: string
  icon: string
  isConnected: boolean
  userName?: string
  avatar?: string
}

function Accounts(): JSX.Element {
  const dispatch = useAppDispatch()
  const { accounts } = useAppSelector((state) => state.account)
  const [accountStatuses, setAccountStatuses] = useState<AccountStatus[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [connectingPlatform, setConnectingPlatform] = useState<string | null>(null)

  useEffect(() => {
    loadAccountStatuses()
  }, [])

  const loadAccountStatuses = async () => {
    setIsLoading(true)

    try {
      // 获取所有账号状态
      const statuses: AccountStatus[] = []

      for (const [platformId, platformConfig] of Object.entries(PLATFORMS)) {
        const isConnected = await getApi().auth.isConnected(platformId)
        const account = await getApi().auth.getAccount(platformId)

        statuses.push({
          platform: platformId,
          name: platformConfig.name,
          icon: platformConfig.icon,
          isConnected,
          userName: account?.name,
          avatar: account?.avatar
        })
      }

      setAccountStatuses(statuses)
    } catch (error) {
      console.error('Failed to load account statuses:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConnect = async (platform: string) => {
    setConnectingPlatform(platform)

    try {
      const result = await getApi().auth.authenticate(platform)

      if (result.success) {
        // 更新Redux状态
        dispatch(
          setAccountConnected({
            id: accounts.find((a) => a.platform === platform)?.id || '',
            isConnected: true,
            name: result.userName
          })
        )

        // 重新加载账号状态
        await loadAccountStatuses()
      } else {
        alert(`连接失败：${result.error}`)
      }
    } catch (error) {
      alert(`连接失败：${error instanceof Error ? error.message : '未知错误'}`)
    } finally {
      setConnectingPlatform(null)
    }
  }

  const handleDisconnect = async (platform: string) => {
    if (!confirm('确定要断开连接吗？')) {
      return
    }

    try {
      await getApi().auth.logout(platform)

      // 更新Redux状态
      dispatch(
        setAccountConnected({
          id: accounts.find((a) => a.platform === platform)?.id || '',
          isConnected: false
        })
      )

      // 重新加载账号状态
      await loadAccountStatuses()
    } catch (error) {
      alert(`断开连接失败：${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col">
      {/* 顶部工具栏 */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <h2 className="text-lg font-semibold text-gray-800">账号管理</h2>
        <button
          onClick={loadAccountStatuses}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          刷新状态
        </button>
      </header>

      {/* 账号列表 */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-4">
          {accountStatuses.map((account) => (
            <div
              key={account.platform}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-3xl mr-4">{account.icon}</span>
                  <div>
                    <h3 className="font-semibold text-gray-800">{account.name}</h3>
                    {account.isConnected ? (
                      <div className="flex items-center mt-1">
                        <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                        <span className="text-sm text-green-600">已连接</span>
                        {account.userName && (
                          <span className="text-sm text-gray-500 ml-2">({account.userName})</span>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center mt-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full mr-2"></span>
                        <span className="text-sm text-gray-500">未连接</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {account.isConnected ? (
                    <>
                      <button
                        onClick={() => handleDisconnect(account.platform)}
                        className="px-4 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        断开连接
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => handleConnect(account.platform)}
                      disabled={connectingPlatform === account.platform}
                      className="px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {connectingPlatform === account.platform ? (
                        <span className="flex items-center">
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          连接中...
                        </span>
                      ) : (
                        '连接账号'
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* 平台说明 */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">
                  {account.platform === 'wechat' && '通过微信公众号OAuth授权连接，支持图文发布'}
                  {account.platform === 'zhihu' && '通过知乎OAuth授权连接，支持文章和回答发布'}
                  {account.platform === 'bilibili' && '通过Cookie登录连接，支持动态和专栏发布'}
                  {account.platform === 'xiaohongshu' && '通过Cookie登录连接，支持图文和视频笔记发布'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Accounts

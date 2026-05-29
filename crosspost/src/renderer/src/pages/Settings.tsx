function Settings(): JSX.Element {
  return (
    <div className="h-full flex flex-col">
      {/* 顶部工具栏 */}
      <header className="h-14 bg-white border-b border-gray-200 flex items-center px-6">
        <h2 className="text-lg font-semibold text-gray-800">设置</h2>
      </header>

      {/* 设置内容 */}
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* 通用设置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">通用设置</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-700">开机自启动</p>
                  <p className="text-sm text-gray-500">系统启动时自动运行CrossPost</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-700">自动保存草稿</p>
                  <p className="text-sm text-gray-500">编辑内容时自动保存草稿</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* 发布设置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">发布设置</h3>
            <div className="space-y-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  发布间隔（秒）
                </label>
                <input
                  type="number"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  defaultValue={5}
                  min={1}
                />
                <p className="text-sm text-gray-500 mt-1">
                  多平台发布时的间隔时间，避免被平台限制
                </p>
              </div>
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  默认发布模式
                </label>
                <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                  <option value="simulate">模拟发布</option>
                  <option value="real">真实发布</option>
                </select>
              </div>
            </div>
          </div>

          {/* 存储设置 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">存储设置</h3>
            <div className="space-y-4">
              <div>
                <label className="block font-medium text-gray-700 mb-1">
                  数据存储路径
                </label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 bg-gray-50"
                    value="C:\Users\...\AppData\Roaming\crosspost"
                    readOnly
                  />
                  <button className="px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">
                    更改
                  </button>
                </div>
              </div>
              <div>
                <p className="font-medium text-gray-700">已用空间</p>
                <p className="text-sm text-gray-500">12.5 MB</p>
              </div>
            </div>
          </div>

          {/* 关于 */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-md font-semibold text-gray-800 mb-4">关于</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <p>应用名称：CrossPost</p>
              <p>版本：1.0.0</p>
              <p>开发者：CrossPost Team</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Settings

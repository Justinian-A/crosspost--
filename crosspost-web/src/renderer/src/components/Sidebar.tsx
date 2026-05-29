import { NavLink } from 'react-router-dom'

interface NavItem {
  path: string
  label: string
  icon: string
}

const navItems: NavItem[] = [
  { path: '/', label: '内容编辑', icon: '📝' },
  { path: '/preview', label: '预览', icon: '👁️' },
  { path: '/publish', label: '发布管理', icon: '🚀' },
  { path: '/accounts', label: '账号管理', icon: '👤' },
  { path: '/settings', label: '设置', icon: '⚙️' }
]

function Sidebar(): JSX.Element {
  return (
    <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-gray-200">
        <h1 className="text-xl font-bold text-blue-600">CrossPost</h1>
      </div>

      {/* 导航菜单 */}
      <nav className="flex-1 py-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 transition-colors ${
                isActive ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600' : ''
              }`
            }
          >
            <span className="mr-3 text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* 底部信息 */}
      <div className="p-4 border-t border-gray-200">
        <p className="text-xs text-gray-500 text-center">CrossPost v1.0.0</p>
      </div>
    </aside>
  )
}

export default Sidebar

import { Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Editor from './pages/Editor'
import Preview from './pages/Preview'
import Publish from './pages/Publish'
import Accounts from './pages/Accounts'
import Settings from './pages/Settings'

function App(): JSX.Element {
  return (
    <div className="flex h-screen bg-gray-50">
      {/* 侧边栏 */}
      <Sidebar />

      {/* 主内容区 */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Editor />} />
          <Route path="/preview" element={<Preview />} />
          <Route path="/publish" element={<Publish />} />
          <Route path="/accounts" element={<Accounts />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

import { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Exam from './pages/Exam'
import { initQuestions } from './db'
import { useStore } from './store/useStore'

function App() {
  const { loadPlayers } = useStore()

  useEffect(() => {
    // 初始化数据库和题库
    initQuestions()
    loadPlayers()
  }, [])

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/exam" element={<Exam />} />
        {/* 后续页面逐步添加
        <Route path="/players" element={<Players />} />
        <Route path="/wrong" element={<WrongBook />} />
        <Route path="/playbooks" element={<Playbooks />} />
        <Route path="/stats" element={<Stats />} />
        */}
      </Routes>
    </Router>
  )
}

export default App

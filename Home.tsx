import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { QuestionCategory } from '../db'
import { Trophy, Users, BookOpen, Target, Shield, Zap, ScrollText, BarChart3, PlayCircle } from 'lucide-react'

const examCategories: { key: QuestionCategory | null; name: string; icon: any; color: string; desc: string }[] = [
  { key: null, name: '综合考试', icon: Trophy, color: 'bg-amber-500', desc: '四大模块随机出题' },
  { key: 'OFFENSE', name: '进攻战术', icon: Target, color: 'bg-orange-500', desc: '阵型、路线、掩护、RPO' },
  { key: 'DEFENSE', name: '防守战术', icon: Shield, color: 'bg-blue-500', desc: '4-3/3-4、Cover系列' },
  { key: 'SPECIAL_TEAMS', name: '特勤组', icon: Zap, color: 'bg-yellow-500', desc: '开球、弃踢、射门' },
  { key: 'RULES', name: '比赛规则', icon: ScrollText, color: 'bg-purple-500', desc: 'NFL/CNFL竞赛规则' },
]

export default function Home() {
  const navigate = useNavigate()
  const { currentPlayer, players, loadPlayers } = useStore()
  const [showPlayerSelect, setShowPlayerSelect] = useState(!currentPlayer)

  const startExam = (category: QuestionCategory | null) => {
    navigate(`/exam?category=${category || 'ALL'}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 text-white">
      {/* 头部 */}
      <header className="bg-green-900/50 backdrop-blur py-6 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center flex items-center justify-center gap-3">
            <Trophy className="w-10 h-10 text-amber-400" />
            美式橄榄球战术手册
          </h1>
          <p className="text-center text-green-200 mt-2">
            专业战术学习与测试平台 v3.0
          </p>
          {currentPlayer && (
            <p className="text-center text-amber-300 mt-1">
              👤 当前球员：{currentPlayer.name} #{currentPlayer.number}
            </p>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* 快速统计 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white/10 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-amber-400">74</div>
            <div className="text-sm text-green-200">题目总数</div>
          </div>
          <div className="bg-white/10 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-blue-400">{players.length}</div>
            <div className="text-sm text-green-200">球员数量</div>
          </div>
          <div className="bg-white/10 rounded-xl p-4 text-center">
            <div className="text-3xl font-bold text-purple-400">5</div>
            <div className="text-sm text-green-200">考试模式</div>
          </div>
        </div>

        {/* 选择考试 */}
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <PlayCircle className="w-6 h-6" /> 选择考试模式
        </h2>

        <div className="grid gap-4 mb-8">
          {examCategories.map((cat) => (
            <button
              key={cat.key || 'ALL'}
              onClick={() => startExam(cat.key)}
              className={`${cat.color} hover:opacity-90 transition-all p-5 rounded-xl flex items-center gap-4 text-left shadow-lg hover:shadow-xl hover:scale-[1.02]`}
            >
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                <cat.icon className="w-7 h-7" />
              </div>
              <div className="flex-1">
                <div className="text-lg font-bold">{cat.name}</div>
                <div className="text-sm text-white/80">{cat.desc}</div>
              </div>
              <div className="text-2xl">→</div>
            </button>
          ))}
        </div>

        {/* 其他功能入口 */}
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => navigate('/players')}
            className="bg-white/10 hover:bg-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <Users className="w-8 h-8 text-blue-400" />
            <span className="font-medium">球员管理</span>
          </button>
          <button
            onClick={() => navigate('/wrong')}
            className="bg-white/10 hover:bg-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <BookOpen className="w-8 h-8 text-red-400" />
            <span className="font-medium">错题本</span>
          </button>
          <button
            onClick={() => navigate('/playbooks')}
            className="bg-white/10 hover:bg-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <ScrollText className="w-8 h-8 text-green-400" />
            <span className="font-medium">战术手册</span>
          </button>
          <button
            onClick={() => navigate('/stats')}
            className="bg-white/10 hover:bg-white/20 p-4 rounded-xl flex flex-col items-center gap-2 transition-all"
          >
            <BarChart3 className="w-8 h-8 text-purple-400" />
            <span className="font-medium">成绩统计</span>
          </button>
        </div>
      </main>
    </div>
  )
}

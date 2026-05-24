import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import { QuestionCategory } from '../db'
import { ArrowLeft, Check, X, Trophy, Clock, ChevronRight } from 'lucide-react'

export default function Exam() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  
  const {
    questions,
    currentIndex,
    userAnswers,
    showAnswers,
    isExamActive,
    startExam,
    submitAnswer,
    nextQuestion,
    finishExam,
    resetExam,
    examCategory
  } = useStore()

  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState<any>(null)

  const categoryParam = searchParams.get('category')

  useEffect(() => {
    const category = categoryParam === 'ALL' ? null : categoryParam as QuestionCategory
    startExam(category)
    return () => resetExam()
  }, [])

  const currentQuestion = questions[currentIndex]

  const handleAnswer = async (answer: string) => {
    if (!currentQuestion) return
    
    submitAnswer(currentQuestion.id!, answer)
    
    // 延迟一下显示答案后再下一题
    setTimeout(async () => {
      const isLast = await nextQuestion()
      if (isLast) {
        const examResult = await finishExam()
        setResult(examResult)
        setShowResult(true)
      }
    }, 1500)
  }

  const categoryNames: Record<string, string> = {
    OFFENSE: '进攻战术',
    DEFENSE: '防守战术',
    SPECIAL_TEAMS: '特勤组',
    RULES: '比赛规则',
    ALL: '综合考试'
  }

  const difficultyColors: Record<string, string> = {
    BEGINNER: 'bg-green-500',
    INTERMEDIATE: 'bg-blue-500',
    ADVANCED: 'bg-orange-500',
    COACH: 'bg-red-600'
  }

  if (!currentQuestion && !showResult) {
    return (
      <div className="min-h-screen bg-green-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">正在准备题目...</p>
        </div>
      </div>
    )
  }

  if (showResult && result) {
    const accuracy = Math.round((result.correctCount / result.totalQuestions) * 100)
    const message = accuracy >= 90 ? '🏆 教练级！太专业了！' :
                    accuracy >= 70 ? '👍 优秀！继续保持！' :
                    accuracy >= 50 ? '💪 不错，继续加油！' : '📚 再接再厉，多练习！'

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 text-white p-4">
        <div className="max-w-xl mx-auto pt-8">
          <div className="text-center mb-8">
            <Trophy className="w-20 h-20 text-amber-400 mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-2">考试完成！</h1>
            <p className="text-green-200">{categoryNames[categoryParam || 'ALL']}</p>
          </div>

          {/* 成绩圆环 */}
          <div className="relative w-40 h-40 mx-auto mb-8">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke={accuracy >= 70 ? '#fbbf24' : '#ef4444'}
                strokeWidth="12"
                strokeDasharray={`${accuracy * 4.4} 440`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-4xl font-bold">{result.correctCount}/{result.totalQuestions}</div>
              <div className="text-lg text-green-200">{accuracy}%</div>
            </div>
          </div>

          <div className="text-center mb-8">
            <p className="text-xl font-medium text-amber-300 mb-2">{message}</p>
            <p className="flex items-center justify-center gap-2 text-green-200">
              <Clock className="w-5 h-5" />
              用时：{Math.floor(result.durationSeconds / 60)}分{result.durationSeconds % 60}秒
            </p>
          </div>

          <div className="flex gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              返回首页
            </button>
            <button
              onClick={() => {
                setShowResult(false)
                startExam(examCategory)
              }}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              再考一次
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  const showAnswerForThis = showAnswers[currentQuestion?.id!]
  const userAnswer = userAnswers[currentQuestion?.id!]
  const isCorrect = userAnswer === currentQuestion?.correctAnswer

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 to-green-950 text-white">
      {/* 顶部进度条 */}
      <div className="bg-green-900/50 p-4">
        <div className="max-w-xl mx-auto">
          <button
            onClick={() => navigate('/')}
            className="mb-3 flex items-center gap-2 text-green-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            退出考试
          </button>
          
          <div className="flex justify-between text-sm text-green-200 mb-2">
            <span>{categoryNames[categoryParam || 'ALL']}</span>
            <span>第 {currentIndex + 1} / {questions.length} 题</span>
          </div>
          
          <div className="h-2 bg-green-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <main className="max-w-xl mx-auto p-4">
        {/* 难度标签 */}
        <div className="mb-4">
          <span className={`${difficultyColors[currentQuestion?.difficulty || 'BEGINNER']} px-3 py-1 rounded-full text-sm`}>
            {currentQuestion?.difficulty === 'BEGINNER' ? '初级' :
             currentQuestion?.difficulty === 'INTERMEDIATE' ? '中级' :
             currentQuestion?.difficulty === 'ADVANCED' ? '高级' : '教练级'}
          </span>
        </div>

        {/* 题目 */}
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-medium leading-relaxed">
            {currentQuestion?.questionText}
          </h2>
        </div>

        {/* 选项 */}
        <div className="space-y-3 mb-6">
          {['A', 'B', 'C', 'D'].map((letter) => {
            const optionText = currentQuestion?.[`option${letter}` as keyof typeof currentQuestion]
            const isSelected = userAnswer === letter
            const isCorrectOption = letter === currentQuestion?.correctAnswer
            
            let buttonStyle = 'bg-white/10 hover:bg-white/20 border-2 border-transparent'
            
            if (showAnswerForThis) {
              if (isCorrectOption) {
                buttonStyle = 'bg-green-600 border-2 border-green-400'
              } else if (isSelected && !isCorrect) {
                buttonStyle = 'bg-red-600 border-2 border-red-400'
              } else {
                buttonStyle = 'bg-white/5 opacity-60'
              }
            } else if (isSelected) {
              buttonStyle = 'bg-blue-600 border-2 border-blue-400'
            }

            return (
              <button
                key={letter}
                onClick={() => !showAnswerForThis && handleAnswer(letter)}
                disabled={showAnswerForThis}
                className={`w-full ${buttonStyle} rounded-xl p-4 text-left transition-all flex items-center gap-4 disabled:cursor-not-allowed`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${
                  showAnswerForThis && isCorrectOption ? 'bg-white text-green-600' :
                  showAnswerForThis && isSelected && !isCorrect ? 'bg-white text-red-600' :
                  'bg-white/20'
                }`}>
                  {showAnswerForThis && isCorrectOption ? <Check className="w-6 h-6" /> :
                   showAnswerForThis && isSelected && !isCorrect ? <X className="w-6 h-6" /> :
                   letter}
                </div>
                <span className="text-lg">{optionText}</span>
              </button>
            )
          })}
        </div>

        {/* 答案解析 */}
        {showAnswerForThis && (
          <div className="bg-green-900/50 border border-green-600 rounded-xl p-4">
            <h3 className="font-bold text-amber-400 mb-2">💡 答案解析</h3>
            <p className="text-green-100 leading-relaxed">{currentQuestion?.explanation}</p>
          </div>
        )}
      </main>
    </div>
  )
}

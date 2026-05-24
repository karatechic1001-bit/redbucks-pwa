import { create } from 'zustand'
import { getDB, Question, QuestionCategory, Player, ExamRecord, WrongQuestion } from '../db'

interface QuizState {
  // 当前考试状态
  questions: Question[]
  currentIndex: number
  userAnswers: Record<number, string>
  showAnswers: Record<number, boolean>
  isExamActive: boolean
  startTime: number
  examCategory: QuestionCategory | null
  
  // 球员状态
  currentPlayer: Player | null
  players: Player[]
  
  // 统计数据
  stats: {
    totalExams: number
    accuracy: number
    wrongCount: number
  }
  
  // Actions
  startExam: (category: QuestionCategory | null, count?: number) => Promise<void>
  submitAnswer: (questionId: number, answer: string) => void
  nextQuestion: () => Promise<boolean>
  finishExam: () => Promise<ExamRecord>
  resetExam: () => void
  
  // 球员管理
  setCurrentPlayer: (player: Player | null) => void
  loadPlayers: () => Promise<void>
  createPlayer: (name: string, number: number, position: string, group: string) => Promise<number>
  
  // 错题本
  wrongQuestions: WrongQuestion[]
  loadWrongQuestions: () => Promise<void>
  markAsMastered: (id: number) => Promise<void>
}

export const useStore = create<QuizState>((set, get) => ({
  // 初始状态
  questions: [],
  currentIndex: 0,
  userAnswers: {},
  showAnswers: {},
  isExamActive: false,
  startTime: 0,
  examCategory: null,
  currentPlayer: null,
  players: [],
  stats: { totalExams: 0, accuracy: 0, wrongCount: 0 },
  wrongQuestions: [],

  // 开始考试
  startExam: async (category, count = 10) => {
    const db = await getDB()
    let allQuestions: Question[]
    
    if (category) {
      allQuestions = await db.getAllFromIndex('questions', 'by-category', category)
    } else {
      allQuestions = await db.getAll('questions')
    }
    
    // 随机打乱
    const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, count)
    
    set({
      questions: shuffled,
      currentIndex: 0,
      userAnswers: {},
      showAnswers: {},
      isExamActive: true,
      startTime: Date.now(),
      examCategory: category
    })
  },

  // 提交答案
  submitAnswer: (questionId, answer) => {
    set(state => ({
      userAnswers: { ...state.userAnswers, [questionId]: answer },
      showAnswers: { ...state.showAnswers, [questionId]: true }
    }))
  },

  // 下一题
  nextQuestion: async () => {
    const state = get()
    if (state.currentIndex < state.questions.length - 1) {
      set({ currentIndex: state.currentIndex + 1 })
      return false
    }
    return true // 最后一题，需要finish
  },

  // 完成考试
  finishExam: async () => {
    const state = get()
    const db = await get()
    
    const correctCount = state.questions.filter(q => {
      const userAnswer = state.userAnswers[q.id!]
      return userAnswer === q.correctAnswer
    }).length

    // 保存考试记录
    const record: Omit<ExamRecord, 'id'> = {
      playerId: state.currentPlayer?.id,
      playerName: state.currentPlayer?.name || '匿名用户',
      category: state.examCategory,
      totalQuestions: state.questions.length,
      correctCount,
      score: correctCount,
      durationSeconds: Math.floor((Date.now() - state.startTime) / 1000),
      examTime: Date.now()
    }

    const db = await getDB()
    const recordId = await db.add('examRecords', record)

    // 更新球员统计
    if (state.currentPlayer) {
      const player = state.currentPlayer
      player.totalExamCount++
      player.totalQuestionCount += state.questions.length
      player.totalCorrectCount += correctCount
      player.lastExamTime = Date.now()
      await db.put('players', player)
    }

    // 保存错题
    for (const q of state.questions) {
      const userAnswer = state.userAnswers[q.id!]
      if (userAnswer && userAnswer !== q.correctAnswer) {
        await db.add('wrongQuestions', {
          playerId: state.currentPlayer?.id || 0,
          questionId: q.id!,
          questionText: q.questionText,
          questionCategory: q.category,
          difficulty: q.difficulty,
          userAnswer,
          correctAnswer: q.correctAnswer,
          explanation: q.explanation,
          reviewCount: 0,
          mastered: false,
          addedTime: Date.now()
        })
      }
    }

    return { ...record, id: recordId as number }
  },

  // 重置考试
  resetExam: () => {
    set({
      questions: [],
      currentIndex: 0,
      userAnswers: {},
      showAnswers: {},
      isExamActive: false,
      startTime: 0,
      examCategory: null
    })
  },

  // 设置当前球员
  setCurrentPlayer: (player) => set({ currentPlayer: player }),

  // 加载球员列表
  loadPlayers: async () => {
    const db = await getDB()
    const players = await db.getAll('players')
    set({ players })
  },

  // 创建球员
  createPlayer: async (name, number, position, group) => {
    const db = await getDB()
    const player: Omit<Player, 'id'> = {
      name,
      number,
      position,
      positionGroup: group as any,
      totalExamCount: 0,
      totalCorrectCount: 0,
      totalQuestionCount: 0,
      offenseAccuracy: 0,
      defenseAccuracy: 0,
      specialTeamsAccuracy: 0,
      rulesAccuracy: 0,
      createdAt: Date.now(),
      lastExamTime: 0
    }
    const id = await db.add('players', player)
    return id as number
  },

  // 加载错题
  loadWrongQuestions: async () => {
    const db = await getDB()
    const wrongs = await db.getAllFromIndex('wrongQuestions', 'mastered', 0)
    set({ wrongQuestions: wrongs })
  },

  // 标记已掌握
  markAsMastered: async (id: number) => {
    const db = await getDB()
    const q = await db.get('wrongQuestions', id)
    if (q) {
      q.mastered = true
      q.lastReviewTime = Date.now()
      q.reviewCount++
      await db.put('wrongQuestions', q)
      await get().loadWrongQuestions()
    }
  }
}))

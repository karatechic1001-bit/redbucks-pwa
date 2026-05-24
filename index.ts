import { openDB, DBSchema, IDBPDatabase } from 'idb'

// 数据类型定义
export type QuestionCategory = 'OFFENSE' | 'DEFENSE' | 'SPECIAL_TEAMS' | 'RULES'
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'COACH'
export type TaskStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
export type PositionGroup = 'OFFENSE' | 'DEFENSE' | 'SPECIAL_TEAMS' | 'COACH' | 'OTHER'

export interface Question {
  id?: number
  category: QuestionCategory
  difficulty: Difficulty
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctAnswer: string
  explanation: string
  diagramUrl?: string
  tags?: string
  isAIGenerated?: boolean
  createdAt?: number
}

export interface Player {
  id?: number
  name: string
  number: number
  position: string
  positionGroup: PositionGroup
  totalExamCount: number
  totalCorrectCount: number
  totalQuestionCount: number
  offenseAccuracy: number
  defenseAccuracy: number
  specialTeamsAccuracy: number
  rulesAccuracy: number
  weakTopics?: string
  createdAt: number
  lastExamTime: number
}

export interface ExamRecord {
  id?: number
  playerId?: number
  playerName?: string
  category?: QuestionCategory
  totalQuestions: number
  correctCount: number
  score: number
  durationSeconds: number
  examTime: number
}

export interface WrongQuestion {
  id?: number
  playerId: number
  questionId: number
  questionText: string
  questionCategory: QuestionCategory
  difficulty: Difficulty
  userAnswer: string
  correctAnswer: string
  explanation: string
  reviewCount: number
  lastReviewTime?: number
  mastered: boolean
  addedTime: number
}

export interface Playbook {
  id?: number
  name: string
  description: string
  category: QuestionCategory
  filePath: string
  fileType: string
  fileSize: number
  isParsed: boolean
  questionCount: number
  createdAt: number
  lastOpenedAt: number
}

// 数据库Schema
interface FootballDB extends DBSchema {
  questions: {
    key: number
    value: Question
    indexes: { 'by-category': QuestionCategory; 'by-difficulty': Difficulty }
  }
  players: {
    key: number
    value: Player
    indexes: { 'by-group': PositionGroup }
  }
  examRecords: {
    key: number
    value: ExamRecord
    indexes: { 'by-player': number; 'by-time': number }
  }
  wrongQuestions: {
    key: number
    value: WrongQuestion
    indexes: { 'by-player': number; 'mastered': boolean }
  }
  playbooks: {
    key: number
    value: Playbook
  }
}

// 单例数据库连接
let dbInstance: IDBPDatabase<FootballDB> | null = null

export async function getDB(): Promise<IDBPDatabase<FootballDB>> {
  if (dbInstance) return dbInstance

  dbInstance = await openDB<FootballDB>('football-tactics-db', 1, {
    upgrade(db) {
      // 题库表
      const questionStore = db.createObjectStore('questions', {
        keyPath: 'id',
        autoIncrement: true
      })
      questionStore.createIndex('by-category', 'category')
      questionStore.createIndex('by-difficulty', 'difficulty')

      // 球员表
      const playerStore = db.createObjectStore('players', {
        keyPath: 'id',
        autoIncrement: true
      })
      playerStore.createIndex('by-group', 'positionGroup')

      // 考试记录表
      const examStore = db.createObjectStore('examRecords', {
        keyPath: 'id',
        autoIncrement: true
      })
      examStore.createIndex('by-player', 'playerId')
      examStore.createIndex('by-time', 'examTime')

      // 错题本表
      const wrongStore = db.createObjectStore('wrongQuestions', {
        keyPath: 'id',
        autoIncrement: true
      })
      wrongStore.createIndex('by-player', 'playerId')
      wrongStore.createIndex('mastered', 'mastered')

      // 战术手册表
      db.createObjectStore('playbooks', {
        keyPath: 'id',
        autoIncrement: true
      })
    }
  })

  return dbInstance
}

// 初始化题库
export async function initQuestions() {
  const db = await getDB()
  const count = await db.count('questions')
  
  if (count === 0) {
    console.log('初始化内置题库...')
    const questions = await import('./initialQuestions').then(m => m.default)
    for (const q of questions) {
      await db.add('questions', q)
    }
    console.log(`初始化完成，共 ${questions.length} 道题`)
  }
}

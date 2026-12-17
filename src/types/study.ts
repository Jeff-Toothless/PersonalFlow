export const CONFIDENCE_LEVELS = ['low', 'medium', 'high'] as const

export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number]
export type ReviewStatus = 'pending' | 'completed'

export interface LearningRecord {
  id: string
  course: string
  topic: string
  learningDate: string
  notes: string
  confidence: ConfidenceLevel
  createdAt: string
  updatedAt: string
}

export type LearningRecordInput = Pick<
  LearningRecord,
  'course' | 'topic' | 'learningDate' | 'notes' | 'confidence'
>

export interface ReviewSession {
  id: string
  learningRecordId: string
  sequence: number
  course: string
  topic: string
  reviewDate: string
  estimatedMinutes: number
  status: ReviewStatus
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface StudyData {
  learningRecords: LearningRecord[]
  reviewSessions: ReviewSession[]
}

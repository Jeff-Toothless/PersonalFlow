import type { LearningRecord, ReviewSession, StudyData } from '../types/study'

export const STUDY_STORAGE_KEY = 'personalflow.study.v1'

const EMPTY_STUDY_DATA: StudyData = { learningRecords: [], reviewSessions: [] }

function isLearningRecord(value: unknown): value is LearningRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<LearningRecord>
  return (
    typeof record.id === 'string' &&
    typeof record.course === 'string' &&
    typeof record.topic === 'string' &&
    typeof record.learningDate === 'string' &&
    typeof record.notes === 'string' &&
    (record.confidence === 'low' || record.confidence === 'medium' || record.confidence === 'high')
  )
}

function isReviewSession(value: unknown): value is ReviewSession {
  if (!value || typeof value !== 'object') return false
  const session = value as Partial<ReviewSession>
  return (
    typeof session.id === 'string' &&
    typeof session.learningRecordId === 'string' &&
    typeof session.sequence === 'number' &&
    typeof session.course === 'string' &&
    typeof session.topic === 'string' &&
    typeof session.reviewDate === 'string' &&
    typeof session.estimatedMinutes === 'number' &&
    (session.status === 'pending' || session.status === 'completed')
  )
}

export function loadStudyData(): StudyData {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEY)
    if (!raw) return EMPTY_STUDY_DATA
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return EMPTY_STUDY_DATA
    const data = parsed as Partial<StudyData>
    return {
      learningRecords: Array.isArray(data.learningRecords)
        ? data.learningRecords.filter(isLearningRecord)
        : [],
      reviewSessions: Array.isArray(data.reviewSessions)
        ? data.reviewSessions.filter(isReviewSession)
        : [],
    }
  } catch {
    return EMPTY_STUDY_DATA
  }
}

export function saveStudyData(data: StudyData): void {
  localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(data))
}

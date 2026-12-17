import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { reconcileReviewSessions } from '../config/reviewSchedule'
import { loadStudyData, saveStudyData } from '../services/studyStorage'
import type { LearningRecord, LearningRecordInput, ReviewSession, StudyData } from '../types/study'

interface StudyContextValue extends StudyData {
  createLearningRecord: (input: LearningRecordInput) => LearningRecord
  updateLearningRecord: (id: string, input: LearningRecordInput) => void
  deleteLearningRecord: (id: string) => void
  toggleReviewSession: (id: string) => void
}

const StudyContext = createContext<StudyContextValue | null>(null)

function cleanInput(input: LearningRecordInput): LearningRecordInput {
  const course = input.course.trim()
  const topic = input.topic.trim()
  if (!course) throw new Error('Course is required')
  if (!topic) throw new Error('Topic is required')
  if (!input.learningDate) throw new Error('Learning date is required')
  return { ...input, course, topic, notes: input.notes.trim() }
}

export function StudyProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StudyData>(loadStudyData)

  useEffect(() => {
    saveStudyData(data)
  }, [data])

  const createLearningRecord = useCallback((input: LearningRecordInput) => {
    const cleaned = cleanInput(input)
    const now = new Date().toISOString()
    const record: LearningRecord = {
      ...cleaned,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    }
    setData((current) => ({
      learningRecords: [...current.learningRecords, record],
      reviewSessions: reconcileReviewSessions(record, current.reviewSessions, undefined, now),
    }))
    return record
  }, [])

  const updateLearningRecord = useCallback((id: string, input: LearningRecordInput) => {
    const cleaned = cleanInput(input)
    const now = new Date().toISOString()
    setData((current) => {
      const original = current.learningRecords.find((record) => record.id === id)
      if (!original) return current
      const record: LearningRecord = { ...original, ...cleaned, updatedAt: now }
      return {
        learningRecords: current.learningRecords.map((item) => (item.id === id ? record : item)),
        reviewSessions: reconcileReviewSessions(record, current.reviewSessions, undefined, now),
      }
    })
  }, [])

  const deleteLearningRecord = useCallback((id: string) => {
    setData((current) => ({
      learningRecords: current.learningRecords.filter((record) => record.id !== id),
      reviewSessions: current.reviewSessions.filter((session) => session.learningRecordId !== id),
    }))
  }, [])

  const toggleReviewSession = useCallback((id: string) => {
    const now = new Date().toISOString()
    setData((current) => ({
      ...current,
      reviewSessions: current.reviewSessions.map((session) =>
        session.id === id
          ? session.status === 'pending'
            ? { ...session, status: 'completed' as const, completedAt: now, updatedAt: now }
            : { ...session, status: 'pending' as const, completedAt: undefined, updatedAt: now }
          : session,
      ),
    }))
  }, [])

  const value = useMemo(
    () => ({
      ...data,
      createLearningRecord,
      updateLearningRecord,
      deleteLearningRecord,
      toggleReviewSession,
    }),
    [data, createLearningRecord, updateLearningRecord, deleteLearningRecord, toggleReviewSession],
  )

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>
}

export function useStudy(): StudyContextValue {
  const context = useContext(StudyContext)
  if (!context) throw new Error('useStudy must be used within StudyProvider')
  return context
}

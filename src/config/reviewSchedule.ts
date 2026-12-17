import type { ConfidenceLevel, LearningRecord, ReviewSession } from '../types/study'
import { parseLocalDate, toDateKey } from '../utils/date'

export interface ReviewRule {
  dayOffset: number
  estimatedMinutes: number
}

export const REVIEW_SCHEDULES: Record<ConfidenceLevel, readonly ReviewRule[]> = {
  low: [
    { dayOffset: 1, estimatedMinutes: 10 },
    { dayOffset: 2, estimatedMinutes: 20 },
    { dayOffset: 4, estimatedMinutes: 20 },
    { dayOffset: 7, estimatedMinutes: 15 },
  ],
  medium: [
    { dayOffset: 1, estimatedMinutes: 10 },
    { dayOffset: 3, estimatedMinutes: 20 },
    { dayOffset: 7, estimatedMinutes: 20 },
    { dayOffset: 14, estimatedMinutes: 15 },
  ],
  high: [
    { dayOffset: 3, estimatedMinutes: 10 },
    { dayOffset: 7, estimatedMinutes: 20 },
    { dayOffset: 14, estimatedMinutes: 20 },
    { dayOffset: 30, estimatedMinutes: 15 },
  ],
}

export function addLocalDays(dateKey: string, days: number): string {
  const date = parseLocalDate(dateKey)
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

export function reconcileReviewSessions(
  record: LearningRecord,
  existing: ReviewSession[],
  createId: () => string = () => crypto.randomUUID(),
  now: string = new Date().toISOString(),
): ReviewSession[] {
  const recordSessions = existing.filter((session) => session.learningRecordId === record.id)
  const otherSessions = existing.filter((session) => session.learningRecordId !== record.id)
  const rules = REVIEW_SCHEDULES[record.confidence]

  const reconciled = rules.map((rule, index) => {
    const sequence = index + 1
    const completed = recordSessions.find(
      (session) => session.sequence === sequence && session.status === 'completed',
    )
    if (completed) return completed

    const pending = recordSessions.find(
      (session) => session.sequence === sequence && session.status === 'pending',
    )

    return {
      id: pending?.id ?? createId(),
      learningRecordId: record.id,
      sequence,
      course: record.course,
      topic: record.topic,
      reviewDate: addLocalDays(record.learningDate, rule.dayOffset),
      estimatedMinutes: rule.estimatedMinutes,
      status: 'pending' as const,
      createdAt: pending?.createdAt ?? now,
      updatedAt: now,
    }
  })

  return [...otherSessions, ...reconciled]
}

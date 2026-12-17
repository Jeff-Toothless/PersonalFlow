import { describe, expect, it } from 'vitest'
import type { ConfidenceLevel, LearningRecord, ReviewSession } from '../types/study'
import { reconcileReviewSessions } from './reviewSchedule'

function record(confidence: ConfidenceLevel = 'low'): LearningRecord {
  return {
    id: 'record-1',
    course: 'CS2040',
    topic: 'AVL trees',
    learningDate: '2026-01-30',
    notes: 'Rotations and balance factors',
    confidence,
    createdAt: '2026-01-30T00:00:00.000Z',
    updatedAt: '2026-01-30T00:00:00.000Z',
  }
}

function idFactory() {
  let next = 0
  return () => `review-${++next}`
}

describe('review scheduling rules', () => {
  it.each([
    ['low', ['2026-01-31', '2026-02-01', '2026-02-03', '2026-02-06']],
    ['medium', ['2026-01-31', '2026-02-02', '2026-02-06', '2026-02-13']],
    ['high', ['2026-02-02', '2026-02-06', '2026-02-13', '2026-03-01']],
  ] as const)('calculates %s confidence dates using local calendar days', (confidence, dates) => {
    const sessions = reconcileReviewSessions(record(confidence), [], idFactory(), '2026-01-30T00:00:00.000Z')
    expect(sessions.map((session) => session.reviewDate)).toEqual(dates)
    expect(sessions.map((session) => session.estimatedMinutes)).toEqual([10, 20, 20, 15])
  })

  it('does not create duplicate sessions when reconciled repeatedly', () => {
    const first = reconcileReviewSessions(record(), [], idFactory())
    const second = reconcileReviewSessions(record(), first, idFactory())
    expect(second).toHaveLength(4)
    expect(new Set(second.map((session) => `${session.learningRecordId}-${session.sequence}`)).size).toBe(4)
    expect(second.map((session) => session.id)).toEqual(first.map((session) => session.id))
  })

  it('preserves completed history while updating pending sessions', () => {
    const original = reconcileReviewSessions(record(), [], idFactory(), '2026-01-30T00:00:00.000Z')
    const completed: ReviewSession = { ...original[0], status: 'completed', completedAt: '2026-01-31T10:00:00.000Z' }
    const changed = { ...record('high'), course: 'CS2040S', topic: 'Balanced search trees', learningDate: '2026-02-10' }
    const reconciled = reconcileReviewSessions(changed, [completed, ...original.slice(1)], idFactory(), '2026-02-10T00:00:00.000Z')

    expect(reconciled).toHaveLength(4)
    expect(reconciled[0]).toEqual(completed)
    expect(reconciled.slice(1).map((session) => session.reviewDate)).toEqual(['2026-02-17', '2026-02-24', '2026-03-12'])
    expect(reconciled.slice(1).every((session) => session.course === 'CS2040S' && session.topic === 'Balanced search trees')).toBe(true)
  })
})

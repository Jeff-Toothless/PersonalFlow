import { beforeEach, describe, expect, it } from 'vitest'
import type { StudyData } from '../types/study'
import { loadStudyData, saveStudyData, STUDY_STORAGE_KEY } from './studyStorage'
import { TASK_STORAGE_KEY } from './taskStorage'

const data: StudyData = {
  learningRecords: [{ id: 'record-1', course: 'CS2040', topic: 'AVL trees', learningDate: '2026-12-12', notes: 'Practice rotations', confidence: 'medium', createdAt: '2026-12-12T00:00:00.000Z', updatedAt: '2026-12-12T00:00:00.000Z' }],
  reviewSessions: [{ id: 'review-1', learningRecordId: 'record-1', sequence: 1, course: 'CS2040', topic: 'AVL trees', reviewDate: '2026-12-13', estimatedMinutes: 10, status: 'pending', createdAt: '2026-12-12T00:00:00.000Z', updatedAt: '2026-12-12T00:00:00.000Z' }],
}

describe('study storage', () => {
  beforeEach(() => localStorage.clear())

  it('persists learning records and review sessions', () => {
    saveStudyData(data)
    expect(loadStudyData()).toEqual(data)
  })

  it('returns empty study data for invalid storage', () => {
    localStorage.setItem(STUDY_STORAGE_KEY, '{invalid')
    expect(loadStudyData()).toEqual({ learningRecords: [], reviewSessions: [] })
  })

  it('does not overwrite existing task data', () => {
    const tasks = '[{"id":"task-1","title":"Existing task"}]'
    localStorage.setItem(TASK_STORAGE_KEY, tasks)
    saveStudyData(data)
    expect(localStorage.getItem(TASK_STORAGE_KEY)).toBe(tasks)
  })
})

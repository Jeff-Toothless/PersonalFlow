import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { EVENT_STORAGE_KEY } from '../services/eventStorage'
import { STUDY_STORAGE_KEY } from '../services/studyStorage'
import { TASK_STORAGE_KEY } from '../services/taskStorage'
import { tomorrowKey } from '../utils/date'
import { addLocalDays } from '../config/reviewSchedule'

describe('tomorrow overview', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/tomorrow')
  })

  it('reads tomorrow records from existing sources without duplicating them', () => {
    const tomorrow = tomorrowKey()
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify([{
      id: 'task-1', title: 'Submit proposal', dueDate: tomorrow, category: 'Research', priority: 'High', completed: false,
      createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z',
    }]))
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify([{
      id: 'event-1', title: 'Overnight workshop', startDate: addLocalDays(tomorrow, -1), startTime: '18:00', endDate: addLocalDays(tomorrow, 1), endTime: '09:00',
      category: 'Workshop', createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z',
    }]))
    localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify({ learningRecords: [], reviewSessions: [
      { id: 'review-1', learningRecordId: 'record-1', sequence: 1, course: 'CS2040S', topic: 'Graphs', reviewDate: tomorrow, estimatedMinutes: 10, status: 'pending', createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z' },
      { id: 'review-2', learningRecordId: 'record-2', sequence: 1, course: 'CS2100', topic: 'Circuits', reviewDate: tomorrow, estimatedMinutes: 10, status: 'completed', completedAt: '2026-12-10T01:00:00.000Z', createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T01:00:00.000Z' },
    ] }))

    render(<App />)

    expect(screen.getByText('Submit proposal')).toBeInTheDocument()
    expect(screen.getByText('Overnight workshop')).toBeInTheDocument()
    expect(screen.getByText('Graphs')).toBeInTheDocument()
    expect(screen.queryByText('Circuits')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(STUDY_STORAGE_KEY) || '{}').reviewSessions).toHaveLength(2)
  })
})

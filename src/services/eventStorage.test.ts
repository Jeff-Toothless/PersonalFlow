import { beforeEach, describe, expect, it } from 'vitest'
import { EMAIL_STORAGE_KEY } from './emailStorage'
import { EVENT_STORAGE_KEY, loadEvents, saveEvents } from './eventStorage'
import { STUDY_STORAGE_KEY } from './studyStorage'
import { TASK_STORAGE_KEY } from './taskStorage'
import type { PlannerEvent } from '../types/event'

const event: PlannerEvent = {
  id: 'event-1',
  title: 'Hackathon',
  description: 'Build together\n#project',
  startDate: '2026-12-14',
  startTime: '09:00',
  endDate: '2026-12-16',
  endTime: '17:00',
  category: 'Community',
  people: 'Project team',
  location: 'Innovation lab',
  createdAt: '2026-12-10T00:00:00.000Z',
  updatedAt: '2026-12-10T00:00:00.000Z',
}

describe('event storage', () => {
  beforeEach(() => localStorage.clear())

  it('saves and restores events without changing other feature data', () => {
    localStorage.setItem(TASK_STORAGE_KEY, '[{"task":"kept"}]')
    localStorage.setItem(STUDY_STORAGE_KEY, '{"study":"kept"}')
    localStorage.setItem(EMAIL_STORAGE_KEY, '{"email":"kept"}')

    saveEvents([event])

    expect(loadEvents()).toEqual([event])
    expect(localStorage.getItem(TASK_STORAGE_KEY)).toBe('[{"task":"kept"}]')
    expect(localStorage.getItem(STUDY_STORAGE_KEY)).toBe('{"study":"kept"}')
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toBe('{"email":"kept"}')
  })

  it('returns an empty list for invalid data without deleting it', () => {
    localStorage.setItem(EVENT_STORAGE_KEY, '{bad')
    expect(loadEvents()).toEqual([])
    expect(localStorage.getItem(EVENT_STORAGE_KEY)).toBe('{bad')
  })
})

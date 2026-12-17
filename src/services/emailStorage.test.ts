import { beforeEach, describe, expect, it } from 'vitest'
import { SYNTHETIC_EMAIL_ANALYSIS } from '../data/syntheticEmailAnalysis'
import { validateEmailAnalysis } from './emailAnalysisParser'
import { EMAIL_STORAGE_KEY, loadEmailInboxData, saveEmailInboxData } from './emailStorage'
import { STUDY_STORAGE_KEY } from './studyStorage'
import { TASK_STORAGE_KEY } from './taskStorage'

describe('email inbox storage', () => {
  beforeEach(() => localStorage.clear())

  it('persists analyses and accepted action identifiers', () => {
    const result = validateEmailAnalysis(SYNTHETIC_EMAIL_ANALYSIS, '2026-12-13T00:00:00.000Z')
    if (!result.success) throw new Error(result.error)
    saveEmailInboxData({ analyses: [result.data], acceptedActionKeys: ['source::action', 'source::action'] })
    expect(loadEmailInboxData()).toMatchObject({ analyses: [result.data], acceptedActionKeys: ['source::action'] })
  })

  it('preserves existing task and study storage', () => {
    localStorage.setItem(TASK_STORAGE_KEY, '[{"id":"task-1"}]')
    localStorage.setItem(STUDY_STORAGE_KEY, '{"learningRecords":[{"id":"record-1"}]}')
    saveEmailInboxData({ analyses: [], acceptedActionKeys: [] })
    expect(localStorage.getItem(TASK_STORAGE_KEY)).toBe('[{"id":"task-1"}]')
    expect(localStorage.getItem(STUDY_STORAGE_KEY)).toBe('{"learningRecords":[{"id":"record-1"}]}')
    expect(localStorage.getItem(EMAIL_STORAGE_KEY)).not.toBeNull()
  })
})

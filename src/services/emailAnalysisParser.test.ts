import { describe, expect, it } from 'vitest'
import { SYNTHETIC_EMAIL_ANALYSIS } from '../data/syntheticEmailAnalysis'
import { parseEmailAnalysisJson, validateEmailAnalysis } from './emailAnalysisParser'

describe('email analysis runtime validation', () => {
  it('imports valid structured analysis and preserves key information', () => {
    const result = validateEmailAnalysis(SYNTHETIC_EMAIL_ANALYSIS, '2026-12-13T00:00:00.000Z')
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.keyInformation).toContain('Submit one PDF containing the current design and a short progress reflection.')
    expect(result.data.suggestedActions[1].deadline).toBeNull()
    expect(result.data.priority).toBe('High')
  })

  it('keeps omitted optional information explicitly unknown', () => {
    const result = validateEmailAnalysis({ sourceId: 'unknown-fields' })
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data).toMatchObject({ subject: null, sender: null, summary: null, priority: 'Unknown', keyInformation: [], importantDates: [], suggestedActions: [] })
  })

  it('rejects invalid JSON without throwing', () => {
    expect(parseEmailAnalysisJson('{invalid')).toEqual({ success: false, error: 'The input is not valid JSON. Check commas, quotes, and brackets.' })
  })

  it('rejects duplicate action IDs and invalid calendar dates', () => {
    const duplicate = validateEmailAnalysis({ sourceId: 'duplicate', suggestedActions: [{ id: 'same', title: 'First' }, { id: 'same', title: 'Second' }] })
    expect(duplicate.success).toBe(false)
    const badDate = validateEmailAnalysis({ sourceId: 'bad-date', importantDates: [{ description: 'Impossible', date: '2026-02-30' }] })
    expect(badDate.success).toBe(false)
  })
})

import { beforeEach, describe, expect, it } from 'vitest'
import { backupFilename, createBackup, parseBackupJson, serializeBackup, validateBackup } from './backupService'
import { EMAIL_STORAGE_KEY } from './emailStorage'
import { EVENT_STORAGE_KEY } from './eventStorage'
import { STUDY_STORAGE_KEY } from './studyStorage'
import { TASK_STORAGE_KEY } from './taskStorage'
import type { PersonalFlowBackup } from '../types/backup'

const timestamp = '2026-12-16T02:00:00.000Z'

const fixtureData = {
  tasks: [{
    id: 'task-1', title: 'Portable task', description: 'Private fixture text', dueDate: '2026-12-20', priority: 'High',
    category: 'Custom research', completed: false, source: { kind: 'email-analysis', sourceId: 'email-1', actionId: 'action-1', sourceReference: 'fixture://email/1' },
    createdAt: timestamp, updatedAt: timestamp,
  }],
  events: [{
    id: 'event-1', title: 'Date-only event', startDate: '2026-12-21', endDate: '2026-12-22', category: 'Custom event',
    createdAt: timestamp, updatedAt: timestamp,
  }],
  study: {
    learningRecords: [{ id: 'record-1', course: 'CS Test', topic: 'Serialization', learningDate: '2026-12-16', notes: 'Fixture notes', confidence: 'medium', createdAt: timestamp, updatedAt: timestamp }],
    reviewSessions: [{ id: 'review-1', learningRecordId: 'record-1', sequence: 1, course: 'CS Test', topic: 'Serialization', reviewDate: '2026-12-17', estimatedMinutes: 10, status: 'pending', createdAt: timestamp, updatedAt: timestamp }],
  },
  emailInbox: {
    analyses: [{
      sourceId: 'email-1', subject: null, sender: null, summary: null, keyInformation: [], importantDates: [{ description: 'Unknown date', date: null }],
      suggestedActions: [{ id: 'action-1', title: 'Portable action', deadline: null }], priority: 'Unknown', sourceReference: 'fixture://email/1', importedAt: timestamp,
    }],
    acceptedActionKeys: ['email-1::action-1'],
  },
}

function seedAllData() {
  localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(fixtureData.tasks))
  localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(fixtureData.events))
  localStorage.setItem(STUDY_STORAGE_KEY, JSON.stringify(fixtureData.study))
  localStorage.setItem(EMAIL_STORAGE_KEY, JSON.stringify(fixtureData.emailInbox))
}

function validBackup(): PersonalFlowBackup {
  seedAllData()
  return createBackup(new Date(timestamp))
}

describe('PersonalFlow backup export and runtime validation', () => {
  beforeEach(() => localStorage.clear())

  it('exports every supported persistence domain and embedded custom categories', () => {
    const backup = validBackup()
    expect(backup).toMatchObject({ application: 'personalflow', schemaVersion: 1, exportedAt: timestamp })
    expect(backup.data.tasks).toHaveLength(1)
    expect(backup.data.events).toHaveLength(1)
    expect(backup.data.study.learningRecords).toHaveLength(1)
    expect(backup.data.study.reviewSessions).toHaveLength(1)
    expect(backup.data.emailInbox.analyses).toHaveLength(1)
    expect(backup.data.emailInbox.acceptedActionKeys).toEqual(['email-1::action-1'])
    expect([backup.data.tasks[0].category, backup.data.events[0].category]).toEqual(['Custom research', 'Custom event'])
  })

  it('does not mutate any LocalStorage value while exporting', () => {
    seedAllData()
    const before = [TASK_STORAGE_KEY, EVENT_STORAGE_KEY, STUDY_STORAGE_KEY, EMAIL_STORAGE_KEY].map((key) => localStorage.getItem(key))
    createBackup(new Date(timestamp))
    const after = [TASK_STORAGE_KEY, EVENT_STORAGE_KEY, STUDY_STORAGE_KEY, EMAIL_STORAGE_KEY].map((key) => localStorage.getItem(key))
    expect(after).toEqual(before)
  })

  it('exports and validates an empty dataset', () => {
    const backup = createBackup(new Date(timestamp))
    const result = validateBackup(backup)
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.counts).toEqual({ tasks: 0, events: 0, learningRecords: 0, reviewSessions: 0, emailAnalyses: 0, acceptedEmailActions: 0, categories: 0 })
  })

  it('preserves absent optional fields, null values, source references, and review relationships through JSON', () => {
    const result = parseBackupJson(serializeBackup(validBackup()))
    expect(result.success).toBe(true)
    if (!result.success) return
    expect(result.data.data.tasks[0]).not.toHaveProperty('dueTime')
    expect(result.data.data.events[0]).not.toHaveProperty('startTime')
    expect(result.data.data.emailInbox.analyses[0]).toMatchObject({ subject: null, sender: null, summary: null, sourceReference: 'fixture://email/1' })
    expect(result.data.data.emailInbox.analyses[0].importantDates[0].date).toBeNull()
    expect(result.data.data.study.reviewSessions[0].learningRecordId).toBe('record-1')
    expect(result.data.data.tasks[0].source).toMatchObject({ sourceId: 'email-1', actionId: 'action-1' })
  })

  it('rejects malformed JSON and unsupported schema versions', () => {
    expect(parseBackupJson('{bad')).toEqual({ success: false, error: 'The selected file is not valid JSON.' })
    const unsupported = { ...validBackup(), schemaVersion: 99 }
    const result = validateBackup(unsupported)
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error).toContain('Unsupported backup schema version')
  })

  it('rejects invalid record types and broken relationships', () => {
    const invalidTask = structuredClone(validBackup()) as unknown as { data: { tasks: Array<Record<string, unknown>> } }
    invalidTask.data.tasks[0].completed = 'no'
    expect(validateBackup(invalidTask).success).toBe(false)

    const brokenReview = structuredClone(validBackup())
    brokenReview.data.study.reviewSessions[0].learningRecordId = 'missing-record'
    const reviewResult = validateBackup(brokenReview)
    expect(reviewResult.success).toBe(false)
    if (!reviewResult.success) expect(reviewResult.error).toContain('does not reference')

    const brokenAction = structuredClone(validBackup())
    brokenAction.data.emailInbox.acceptedActionKeys = ['email-1::missing-action']
    expect(validateBackup(brokenAction).success).toBe(false)
  })

  it('uses the requested local-date filename format', () => {
    expect(backupFilename(new Date(2026, 11, 16, 23, 30))).toBe('personalflow-backup-2026-12-16.json')
  })
})

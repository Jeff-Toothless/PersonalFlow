import { loadEmailInboxData } from './emailStorage'
import { loadEvents } from './eventStorage'
import { loadStudyData } from './studyStorage'
import { loadTasks } from './taskStorage'
import type { BackupCounts, BackupValidationResult, PersonalFlowBackup, PersonalFlowBackupData } from '../types/backup'
import { PERSONALFLOW_BACKUP_APPLICATION, PERSONALFLOW_BACKUP_SCHEMA_VERSION } from '../types/backup'
import { parseLocalDate, toDateKey } from '../utils/date'

type JsonObject = Record<string, unknown>

function object(value: unknown, path: string): JsonObject {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${path} must be an object.`)
  return value as JsonObject
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`${path} must be an array.`)
  return value
}

function string(value: unknown, path: string, allowEmpty = false): asserts value is string {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim())) throw new Error(`${path} must be ${allowEmpty ? 'a string' : 'a non-empty string'}.`)
}

function optionalString(value: unknown, path: string): void {
  if (value !== undefined && typeof value !== 'string') throw new Error(`${path} must be a string when provided.`)
}

function nullableString(value: unknown, path: string): void {
  if (value !== null && typeof value !== 'string') throw new Error(`${path} must be a string or null.`)
}

function boolean(value: unknown, path: string): asserts value is boolean {
  if (typeof value !== 'boolean') throw new Error(`${path} must be a boolean.`)
}

function finiteNumber(value: unknown, path: string, minimum = 0): asserts value is number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < minimum) throw new Error(`${path} must be a finite number of at least ${minimum}.`)
}

function oneOf(value: unknown, choices: readonly string[], path: string): void {
  if (typeof value !== 'string' || !choices.includes(value)) throw new Error(`${path} has an unsupported value.`)
}

function isoTimestamp(value: unknown, path: string): void {
  string(value, path)
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString() !== value) throw new Error(`${path} must be an ISO timestamp.`)
}

function localDate(value: unknown, path: string): void {
  string(value, path)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${path} must use YYYY-MM-DD format.`)
  const parsed = parseLocalDate(value)
  if (Number.isNaN(parsed.getTime()) || toDateKey(parsed) !== value) throw new Error(`${path} is not a valid calendar date.`)
}

function nullableLocalDate(value: unknown, path: string): void {
  if (value !== null) localDate(value, path)
}

function time(value: unknown, path: string): void {
  string(value, path)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) throw new Error(`${path} must use 24-hour HH:mm format.`)
}

function optionalTime(value: unknown, path: string): void {
  if (value !== undefined) time(value, path)
}

function unique(values: string[], path: string): void {
  if (new Set(values).size !== values.length) throw new Error(`${path} must use unique identifiers.`)
}

function validateTask(value: unknown, index: number): void {
  const path = `data.tasks[${index}]`
  const task = object(value, path)
  string(task.id, `${path}.id`); string(task.title, `${path}.title`); localDate(task.dueDate, `${path}.dueDate`)
  optionalTime(task.dueTime, `${path}.dueTime`); oneOf(task.priority, ['High', 'Medium', 'Low'], `${path}.priority`)
  if (task.estimatedMinutes !== undefined) finiteNumber(task.estimatedMinutes, `${path}.estimatedMinutes`, 1)
  string(task.category, `${path}.category`); optionalString(task.description, `${path}.description`)
  optionalString(task.people, `${path}.people`); optionalString(task.location, `${path}.location`)
  boolean(task.completed, `${path}.completed`); if (task.completedAt !== undefined) isoTimestamp(task.completedAt, `${path}.completedAt`)
  isoTimestamp(task.createdAt, `${path}.createdAt`); isoTimestamp(task.updatedAt, `${path}.updatedAt`)
  if (task.source !== undefined) {
    const source = object(task.source, `${path}.source`)
    if (source.kind !== 'email-analysis') throw new Error(`${path}.source.kind must be email-analysis.`)
    string(source.sourceId, `${path}.source.sourceId`); string(source.actionId, `${path}.source.actionId`)
    optionalString(source.sourceReference, `${path}.source.sourceReference`)
  }
}

function validateEvent(value: unknown, index: number): void {
  const path = `data.events[${index}]`
  const event = object(value, path)
  string(event.id, `${path}.id`); string(event.title, `${path}.title`)
  localDate(event.startDate, `${path}.startDate`); localDate(event.endDate, `${path}.endDate`)
  optionalTime(event.startTime, `${path}.startTime`); optionalTime(event.endTime, `${path}.endTime`)
  if (Boolean(event.startTime) !== Boolean(event.endTime)) throw new Error(`${path} must provide both times or neither.`)
  if ((event.endDate as string) < (event.startDate as string)) throw new Error(`${path} ends before it starts.`)
  if (event.startTime && event.endTime && `${event.endDate}T${event.endTime}` <= `${event.startDate}T${event.startTime}`) throw new Error(`${path} has an invalid timed interval.`)
  string(event.category, `${path}.category`); optionalString(event.description, `${path}.description`)
  optionalString(event.people, `${path}.people`); optionalString(event.location, `${path}.location`)
  isoTimestamp(event.createdAt, `${path}.createdAt`); isoTimestamp(event.updatedAt, `${path}.updatedAt`)
}

function validateLearningRecord(value: unknown, index: number): string {
  const path = `data.study.learningRecords[${index}]`
  const record = object(value, path)
  string(record.id, `${path}.id`); string(record.course, `${path}.course`); string(record.topic, `${path}.topic`)
  localDate(record.learningDate, `${path}.learningDate`); string(record.notes, `${path}.notes`, true)
  oneOf(record.confidence, ['low', 'medium', 'high'], `${path}.confidence`)
  isoTimestamp(record.createdAt, `${path}.createdAt`); isoTimestamp(record.updatedAt, `${path}.updatedAt`)
  return record.id
}

function validateReviewSession(value: unknown, index: number, learningRecordIds: Set<string>): { id: string; relationship: string } {
  const path = `data.study.reviewSessions[${index}]`
  const session = object(value, path)
  string(session.id, `${path}.id`); string(session.learningRecordId, `${path}.learningRecordId`)
  if (!learningRecordIds.has(session.learningRecordId)) throw new Error(`${path}.learningRecordId does not reference an exported learning record.`)
  finiteNumber(session.sequence, `${path}.sequence`, 1)
  if (!Number.isInteger(session.sequence)) throw new Error(`${path}.sequence must be an integer.`)
  string(session.course, `${path}.course`); string(session.topic, `${path}.topic`); localDate(session.reviewDate, `${path}.reviewDate`)
  finiteNumber(session.estimatedMinutes, `${path}.estimatedMinutes`, 1); oneOf(session.status, ['pending', 'completed'], `${path}.status`)
  if (session.completedAt !== undefined) isoTimestamp(session.completedAt, `${path}.completedAt`)
  if (session.status === 'completed' && session.completedAt === undefined) throw new Error(`${path}.completedAt is required for a completed review.`)
  if (session.status === 'pending' && session.completedAt !== undefined) throw new Error(`${path}.completedAt must be absent for a pending review.`)
  isoTimestamp(session.createdAt, `${path}.createdAt`); isoTimestamp(session.updatedAt, `${path}.updatedAt`)
  return { id: session.id, relationship: `${session.learningRecordId}::${session.sequence}` }
}

function validateEmailAnalysis(value: unknown, index: number): { sourceId: string; actionKeys: string[] } {
  const path = `data.emailInbox.analyses[${index}]`
  const analysis = object(value, path)
  string(analysis.sourceId, `${path}.sourceId`); nullableString(analysis.subject, `${path}.subject`)
  nullableString(analysis.sender, `${path}.sender`); nullableString(analysis.summary, `${path}.summary`)
  array(analysis.keyInformation, `${path}.keyInformation`).forEach((item, itemIndex) => string(item, `${path}.keyInformation[${itemIndex}]`))
  array(analysis.importantDates, `${path}.importantDates`).forEach((item, itemIndex) => {
    const date = object(item, `${path}.importantDates[${itemIndex}]`)
    string(date.description, `${path}.importantDates[${itemIndex}].description`)
    nullableLocalDate(date.date, `${path}.importantDates[${itemIndex}].date`)
  })
  const actionKeys = array(analysis.suggestedActions, `${path}.suggestedActions`).map((item, itemIndex) => {
    const action = object(item, `${path}.suggestedActions[${itemIndex}]`)
    string(action.id, `${path}.suggestedActions[${itemIndex}].id`); string(action.title, `${path}.suggestedActions[${itemIndex}].title`)
    nullableLocalDate(action.deadline, `${path}.suggestedActions[${itemIndex}].deadline`)
    return `${analysis.sourceId}::${action.id}`
  })
  unique(actionKeys, `${path}.suggestedActions`)
  oneOf(analysis.priority, ['High', 'Medium', 'Low', 'Unknown'], `${path}.priority`)
  optionalString(analysis.sourceReference, `${path}.sourceReference`); isoTimestamp(analysis.importedAt, `${path}.importedAt`)
  return { sourceId: analysis.sourceId, actionKeys }
}

function validateData(value: unknown): PersonalFlowBackupData {
  const data = object(value, 'data')
  const tasks = array(data.tasks, 'data.tasks'); tasks.forEach(validateTask)
  unique(tasks.map((task, index) => { const item = object(task, `data.tasks[${index}]`); return item.id as string }), 'data.tasks')
  const events = array(data.events, 'data.events'); events.forEach(validateEvent)
  unique(events.map((event, index) => { const item = object(event, `data.events[${index}]`); return item.id as string }), 'data.events')

  const study = object(data.study, 'data.study')
  const learningRecords = array(study.learningRecords, 'data.study.learningRecords')
  const learningRecordIds = learningRecords.map(validateLearningRecord); unique(learningRecordIds, 'data.study.learningRecords')
  const reviewSessions = array(study.reviewSessions, 'data.study.reviewSessions')
  const reviews = reviewSessions.map((session, index) => validateReviewSession(session, index, new Set(learningRecordIds)))
  unique(reviews.map((review) => review.id), 'data.study.reviewSessions')
  unique(reviews.map((review) => review.relationship), 'data.study.reviewSessions learningRecordId/sequence pairs')

  const emailInbox = object(data.emailInbox, 'data.emailInbox')
  const analyses = array(emailInbox.analyses, 'data.emailInbox.analyses')
  const validatedAnalyses = analyses.map(validateEmailAnalysis); unique(validatedAnalyses.map((analysis) => analysis.sourceId), 'data.emailInbox.analyses')
  const validActionKeys = new Set(validatedAnalyses.flatMap((analysis) => analysis.actionKeys))
  const acceptedActionKeys = array(emailInbox.acceptedActionKeys, 'data.emailInbox.acceptedActionKeys')
  acceptedActionKeys.forEach((key, index) => { string(key, `data.emailInbox.acceptedActionKeys[${index}]`); if (!validActionKeys.has(key)) throw new Error(`data.emailInbox.acceptedActionKeys[${index}] does not reference an exported suggested action.`) })
  unique(acceptedActionKeys as string[], 'data.emailInbox.acceptedActionKeys')
  return data as unknown as PersonalFlowBackupData
}

export function countBackupData(data: PersonalFlowBackupData): BackupCounts {
  const categories = new Set([...data.tasks.map((task) => task.category), ...data.events.map((event) => event.category)].filter(Boolean))
  return {
    tasks: data.tasks.length, events: data.events.length, learningRecords: data.study.learningRecords.length,
    reviewSessions: data.study.reviewSessions.length, emailAnalyses: data.emailInbox.analyses.length,
    acceptedEmailActions: data.emailInbox.acceptedActionKeys.length, categories: categories.size,
  }
}

export function createBackup(exportedAt = new Date()): PersonalFlowBackup {
  return {
    application: PERSONALFLOW_BACKUP_APPLICATION,
    schemaVersion: PERSONALFLOW_BACKUP_SCHEMA_VERSION,
    exportedAt: exportedAt.toISOString(),
    data: { tasks: loadTasks(), events: loadEvents(), study: loadStudyData(), emailInbox: loadEmailInboxData() },
  }
}

export function validateBackup(value: unknown): BackupValidationResult {
  try {
    const backup = object(value, 'backup')
    if (backup.application !== PERSONALFLOW_BACKUP_APPLICATION) throw new Error('This file is not a PersonalFlow backup.')
    if (backup.schemaVersion !== PERSONALFLOW_BACKUP_SCHEMA_VERSION) throw new Error(`Unsupported backup schema version. This app supports version ${PERSONALFLOW_BACKUP_SCHEMA_VERSION}.`)
    isoTimestamp(backup.exportedAt, 'exportedAt')
    const data = validateData(backup.data)
    const validBackup = backup as unknown as PersonalFlowBackup
    return { success: true, data: validBackup, counts: countBackupData(data) }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'The backup is invalid.' }
  }
}

export function parseBackupJson(json: string): BackupValidationResult {
  try { return validateBackup(JSON.parse(json)) }
  catch { return { success: false, error: 'The selected file is not valid JSON.' } }
}

export function serializeBackup(backup: PersonalFlowBackup): string {
  return JSON.stringify(backup, null, 2)
}

export function backupFilename(exportedAt: Date): string {
  return `personalflow-backup-${toDateKey(exportedAt)}.json`
}

export function downloadBackup(backup: PersonalFlowBackup): void {
  const validation = validateBackup(backup)
  if (!validation.success) throw new Error(validation.error)
  const blob = new Blob([serializeBackup(backup)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = backupFilename(new Date(backup.exportedAt))
  link.click()
  URL.revokeObjectURL(url)
}

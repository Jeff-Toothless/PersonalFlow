import type { EmailAnalysis, EmailImportantDate, EmailPriority, EmailSuggestedAction } from '../types/email'
import { parseLocalDate, toDateKey } from '../utils/date'

export type EmailAnalysisParseResult =
  | { success: true; data: EmailAnalysis }
  | { success: false; error: string }

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be a non-empty string.`)
  return value.trim()
}

function optionalUnknownString(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string') throw new Error(`${field} must be a string or null.`)
  return value.trim() || null
}

function optionalSourceReference(value: unknown): string | undefined {
  if (value === undefined || value === null || value === '') return undefined
  if (typeof value !== 'string') throw new Error('sourceReference must be a string when provided.')
  return value.trim() || undefined
}

function localDate(value: unknown, field: string): string | null {
  if (value === undefined || value === null || value === '') return null
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`${field} must use YYYY-MM-DD format or be null.`)
  const parsed = parseLocalDate(value)
  if (Number.isNaN(parsed.getTime()) || toDateKey(parsed) !== value) throw new Error(`${field} is not a valid calendar date.`)
  return value
}

function priority(value: unknown): EmailPriority {
  if (value === undefined || value === null || value === '') return 'Unknown'
  if (typeof value !== 'string') throw new Error('priority must be High, Medium, Low, or Unknown.')
  const normalized = value.trim().toLowerCase()
  if (normalized === 'high') return 'High'
  if (normalized === 'medium') return 'Medium'
  if (normalized === 'low') return 'Low'
  if (normalized === 'unknown') return 'Unknown'
  throw new Error('priority must be High, Medium, Low, or Unknown.')
}

function stringArray(value: unknown, field: string): string[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error(`${field} must be an array of strings.`)
  return value.map((item, index) => requiredString(item, `${field}[${index}]`))
}

function importantDates(value: unknown): EmailImportantDate[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error('importantDates must be an array.')
  return value.map((item, index) => {
    if (!isObject(item)) throw new Error(`importantDates[${index}] must be an object.`)
    return {
      description: requiredString(item.description, `importantDates[${index}].description`),
      date: localDate(item.date, `importantDates[${index}].date`),
    }
  })
}

function suggestedActions(value: unknown): EmailSuggestedAction[] {
  if (value === undefined) return []
  if (!Array.isArray(value)) throw new Error('suggestedActions must be an array.')
  const actions = value.map((item, index) => {
    if (!isObject(item)) throw new Error(`suggestedActions[${index}] must be an object.`)
    return {
      id: requiredString(item.id, `suggestedActions[${index}].id`),
      title: requiredString(item.title, `suggestedActions[${index}].title`),
      deadline: localDate(item.deadline, `suggestedActions[${index}].deadline`),
    }
  })
  if (new Set(actions.map((action) => action.id)).size !== actions.length) throw new Error('suggestedActions must use unique IDs within an email analysis.')
  return actions
}

export function validateEmailAnalysis(value: unknown, importedAt = new Date().toISOString()): EmailAnalysisParseResult {
  try {
    if (!isObject(value)) throw new Error('The imported value must be a JSON object.')
    return {
      success: true,
      data: {
        sourceId: requiredString(value.sourceId, 'sourceId'),
        subject: optionalUnknownString(value.subject, 'subject'),
        sender: optionalUnknownString(value.sender, 'sender'),
        summary: optionalUnknownString(value.summary, 'summary'),
        keyInformation: stringArray(value.keyInformation, 'keyInformation'),
        importantDates: importantDates(value.importantDates),
        suggestedActions: suggestedActions(value.suggestedActions),
        priority: priority(value.priority),
        sourceReference: optionalSourceReference(value.sourceReference),
        importedAt,
      },
    }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'The email analysis is invalid.' }
  }
}

export function parseEmailAnalysisJson(json: string): EmailAnalysisParseResult {
  if (!json.trim()) return { success: false, error: 'Paste an email analysis or load the synthetic sample first.' }
  try {
    return validateEmailAnalysis(JSON.parse(json))
  } catch {
    return { success: false, error: 'The input is not valid JSON. Check commas, quotes, and brackets.' }
  }
}

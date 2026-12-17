import { validateEmailAnalysis } from './emailAnalysisParser'
import type { EmailInboxData } from '../types/email'

export const EMAIL_STORAGE_KEY = 'personalflow.email-intelligence.v1'

const EMPTY_EMAIL_DATA: EmailInboxData = { analyses: [], acceptedActionKeys: [] }

export function loadEmailInboxData(): EmailInboxData {
  try {
    const raw = localStorage.getItem(EMAIL_STORAGE_KEY)
    if (!raw) return EMPTY_EMAIL_DATA
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return EMPTY_EMAIL_DATA
    const candidate = parsed as Partial<EmailInboxData>
    const analyses = Array.isArray(candidate.analyses)
      ? candidate.analyses.flatMap((analysis) => {
          const importedAt = analysis && typeof analysis === 'object' && 'importedAt' in analysis && typeof analysis.importedAt === 'string' ? analysis.importedAt : undefined
          const result = validateEmailAnalysis(analysis, importedAt)
          return result.success ? [result.data] : []
        })
      : []
    const acceptedActionKeys = Array.isArray(candidate.acceptedActionKeys)
      ? [...new Set(candidate.acceptedActionKeys.filter((key): key is string => typeof key === 'string'))]
      : []
    return { analyses, acceptedActionKeys }
  } catch {
    return EMPTY_EMAIL_DATA
  }
}

export function saveEmailInboxData(data: EmailInboxData): void {
  localStorage.setItem(EMAIL_STORAGE_KEY, JSON.stringify(data))
}

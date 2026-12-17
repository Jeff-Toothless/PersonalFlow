export const EMAIL_PRIORITIES = ['High', 'Medium', 'Low', 'Unknown'] as const

export type EmailPriority = (typeof EMAIL_PRIORITIES)[number]

export interface EmailImportantDate {
  description: string
  date: string | null
}

export interface EmailSuggestedAction {
  id: string
  title: string
  deadline: string | null
}

export interface EmailAnalysis {
  sourceId: string
  subject: string | null
  sender: string | null
  summary: string | null
  keyInformation: string[]
  importantDates: EmailImportantDate[]
  suggestedActions: EmailSuggestedAction[]
  priority: EmailPriority
  sourceReference?: string
  importedAt: string
}

export interface EmailInboxData {
  analyses: EmailAnalysis[]
  acceptedActionKeys: string[]
}

export function emailActionKey(sourceId: string, actionId: string): string {
  return `${sourceId}::${actionId}`
}

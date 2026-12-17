import type { EmailInboxData } from './email'
import type { PlannerEvent } from './event'
import type { StudyData } from './study'
import type { Task } from './task'

export const PERSONALFLOW_BACKUP_APPLICATION = 'personalflow' as const
export const PERSONALFLOW_BACKUP_SCHEMA_VERSION = 1 as const

export interface PersonalFlowBackupData {
  tasks: Task[]
  events: PlannerEvent[]
  study: StudyData
  emailInbox: EmailInboxData
}

export interface PersonalFlowBackup {
  application: typeof PERSONALFLOW_BACKUP_APPLICATION
  schemaVersion: typeof PERSONALFLOW_BACKUP_SCHEMA_VERSION
  exportedAt: string
  data: PersonalFlowBackupData
}

export interface BackupCounts {
  tasks: number
  events: number
  learningRecords: number
  reviewSessions: number
  emailAnalyses: number
  acceptedEmailActions: number
  categories: number
}

export type BackupValidationResult =
  | { success: true; data: PersonalFlowBackup; counts: BackupCounts }
  | { success: false; error: string }

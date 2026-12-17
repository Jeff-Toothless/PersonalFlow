import { useMemo, useState, type ChangeEvent } from 'react'
import { PageHeader } from '../components/PageHeader'
import { useEmailInbox } from '../context/EmailContext'
import { useEvents } from '../context/EventContext'
import { useStudy } from '../context/StudyContext'
import { useTasks } from '../context/TaskContext'
import { createBackup, downloadBackup, parseBackupJson } from '../services/backupService'
import type { BackupCounts } from '../types/backup'

const countLabels: Array<[keyof BackupCounts, string]> = [
  ['tasks', 'Tasks'], ['events', 'Events'], ['learningRecords', 'Learning logs'],
  ['reviewSessions', 'Study reviews'], ['emailAnalyses', 'Inbox analyses'],
  ['acceptedEmailActions', 'Accepted email actions'], ['categories', 'Categories'],
]

function CountGrid({ counts }: { counts: BackupCounts }) {
  return <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">{countLabels.map(([key, label]) => <div key={key} className="rounded-xl bg-slate-50 p-3"><p className="text-2xl font-bold text-ink">{counts[key]}</p><p className="mt-1 text-xs leading-4 text-slate-500">{label}</p></div>)}</div>
}

export function DataManagementPage() {
  const { tasks } = useTasks()
  const { events } = useEvents()
  const { learningRecords, reviewSessions } = useStudy()
  const { analyses, acceptedActionKeys } = useEmailInbox()
  const [exportMessage, setExportMessage] = useState('')
  const [validationError, setValidationError] = useState('')
  const [validatedCounts, setValidatedCounts] = useState<BackupCounts | null>(null)
  const currentCounts = useMemo<BackupCounts>(() => ({
    tasks: tasks.length, events: events.length, learningRecords: learningRecords.length,
    reviewSessions: reviewSessions.length, emailAnalyses: analyses.length,
    acceptedEmailActions: acceptedActionKeys.length,
    categories: new Set([...tasks.map((task) => task.category), ...events.map((event) => event.category)].filter(Boolean)).size,
  }), [acceptedActionKeys, analyses, events, learningRecords, reviewSessions, tasks])

  function exportData() {
    setExportMessage('')
    try {
      const backup = createBackup()
      downloadBackup(backup)
      setExportMessage('Backup downloaded. Exporting did not change your PersonalFlow data.')
    } catch (error) {
      setExportMessage(error instanceof Error ? error.message : 'The backup could not be created.')
    }
  }

  async function validateFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setValidationError('')
    setValidatedCounts(null)
    try {
      const result = parseBackupJson(await file.text())
      if (!result.success) setValidationError(result.error)
      else setValidatedCounts(result.counts)
    } catch {
      setValidationError('The selected backup could not be read.')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Local data portability" title="Data management" description="Download a complete, versioned JSON backup or validate a backup file without changing your current data." />
      <div className="space-y-6">
        <section className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Export</p>
          <h2 className="mt-1 text-xl font-bold text-ink">Download all PersonalFlow data</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Includes Tasks, Events, learning logs, review sessions, embedded custom categories, Inbox analyses, accepted action references, and source traceability. It contains no credentials or unrelated browser data.</p>
          <CountGrid counts={currentCounts} />
          <button type="button" className="btn-primary mt-6" onClick={exportData}>Download JSON backup</button>
          {exportMessage && <p className="mt-3 text-sm font-medium text-slate-600" role="status">{exportMessage}</p>}
        </section>

        <section className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-violet-600">Validate</p>
          <h2 className="mt-1 text-xl font-bold text-ink">Check a backup file</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">Validation checks the application ID, schema version, record types, dates, time ranges, unique IDs, review links, and accepted action references. Nothing is restored or replaced.</p>
          <label className="btn-secondary mt-5 cursor-pointer" htmlFor="backup-file">Choose JSON backup</label>
          <input id="backup-file" type="file" accept="application/json,.json" className="sr-only" onChange={validateFile} />
          {validationError && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">{validationError}</p>}
          {validatedCounts && <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/50 p-4"><p className="font-semibold text-brand-800">Valid PersonalFlow schema v1 backup</p><p className="mt-1 text-sm text-slate-600">Record counts are shown for preview only. Your existing data is unchanged.</p><CountGrid counts={validatedCounts} /></div>}
        </section>

        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6">
          <h2 className="font-bold text-amber-900">Restore is not enabled yet</h2>
          <p className="mt-2 text-sm leading-6 text-amber-800">PersonalFlow currently stores four separate LocalStorage domains. A safe restore needs coordinated writes, rollback if any write fails, a recovery copy, and a provider reload. This session intentionally validates files without replacing personal data.</p>
        </section>
      </div>
    </div>
  )
}

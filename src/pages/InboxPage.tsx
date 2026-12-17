import { useMemo, useState } from 'react'
import { EmailAnalysisDetails } from '../components/email/EmailAnalysisDetails'
import { SuggestedActionCard, type ActionTaskDraft } from '../components/email/SuggestedActionCard'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { CheckIcon } from '../components/icons'
import { useEmailInbox } from '../context/EmailContext'
import { useTasks } from '../context/TaskContext'
import { SYNTHETIC_EMAIL_ANALYSIS_JSON } from '../data/syntheticEmailAnalysis'
import { parseEmailAnalysisJson } from '../services/emailAnalysisParser'
import { emailActionKey, type EmailAnalysis, type EmailSuggestedAction } from '../types/email'
import type { TaskCategory, TaskPriority } from '../types/task'

type CompleteActionTaskDraft = Omit<ActionTaskDraft, 'priority' | 'category'> & {
  priority: TaskPriority
  category: TaskCategory
}

function initialDraft(action: EmailSuggestedAction, analysis: EmailAnalysis): ActionTaskDraft {
  return {
    title: action.title,
    dueDate: action.deadline || '',
    priority: analysis.priority === 'Unknown' ? '' : analysis.priority,
    estimatedMinutes: '',
    category: '',
  }
}

function draftIsValid(draft: ActionTaskDraft | undefined): draft is CompleteActionTaskDraft {
  return Boolean(draft?.title.trim() && draft.dueDate && draft.priority && draft.category.trim() && (!draft.estimatedMinutes || Number(draft.estimatedMinutes) > 0))
}

export function InboxPage() {
  const { analyses, acceptedActionKeys, importAnalysis, markActionsAccepted } = useEmailInbox()
  const { tasks, createTask } = useTasks()
  const [jsonInput, setJsonInput] = useState('')
  const [activeSourceId, setActiveSourceId] = useState(() => analyses.at(-1)?.sourceId || '')
  const [importError, setImportError] = useState('')
  const [selection, setSelection] = useState<Record<string, ActionTaskDraft>>({})
  const [actionErrors, setActionErrors] = useState<string[]>([])
  const [successMessage, setSuccessMessage] = useState('')

  const activeAnalysis = useMemo(() => analyses.find((analysis) => analysis.sourceId === activeSourceId) || analyses.at(-1), [analyses, activeSourceId])
  const acceptedSet = useMemo(() => new Set([
    ...acceptedActionKeys,
    ...tasks.flatMap((task) => task.source?.kind === 'email-analysis' ? [emailActionKey(task.source.sourceId, task.source.actionId)] : []),
  ]), [acceptedActionKeys, tasks])

  function handleImport() {
    setImportError('')
    setSuccessMessage('')
    const result = parseEmailAnalysisJson(jsonInput)
    if (!result.success) {
      setImportError(result.error)
      return
    }
    importAnalysis(result.data)
    setActiveSourceId(result.data.sourceId)
    setSelection({})
    setActionErrors([])
    setSuccessMessage('Email analysis imported. Review and select actions before creating any tasks.')
  }

  function toggleAction(action: EmailSuggestedAction) {
    if (!activeAnalysis) return
    const key = emailActionKey(activeAnalysis.sourceId, action.id)
    if (acceptedSet.has(key)) return
    setSelection((current) => {
      if (current[key]) {
        const next = { ...current }
        delete next[key]
        return next
      }
      return { ...current, [key]: initialDraft(action, activeAnalysis) }
    })
    setActionErrors((current) => current.filter((item) => item !== key))
    setSuccessMessage('')
  }

  function createSelectedTasks() {
    if (!activeAnalysis) return
    const selectedActions = activeAnalysis.suggestedActions.filter((action) => selection[emailActionKey(activeAnalysis.sourceId, action.id)])
    if (!selectedActions.length) {
      setActionErrors([])
      setImportError('Select at least one suggested action first.')
      return
    }
    const invalidKeys = selectedActions.map((action) => emailActionKey(activeAnalysis.sourceId, action.id)).filter((key) => !draftIsValid(selection[key]) || acceptedSet.has(key))
    if (invalidKeys.length) {
      setActionErrors(invalidKeys)
      setImportError('Complete all required task fields. No tasks were created.')
      return
    }

    const createdKeys: string[] = []
    selectedActions.forEach((action) => {
      const key = emailActionKey(activeAnalysis.sourceId, action.id)
      const draft = selection[key]
      if (!draftIsValid(draft)) return
      createTask({
        title: draft.title.trim(),
        dueDate: draft.dueDate,
        priority: draft.priority,
        estimatedMinutes: draft.estimatedMinutes ? Number(draft.estimatedMinutes) : undefined,
        category: draft.category,
        source: { kind: 'email-analysis', sourceId: activeAnalysis.sourceId, actionId: action.id, sourceReference: activeAnalysis.sourceReference },
      })
      createdKeys.push(key)
    })
    markActionsAccepted(createdKeys)
    setSelection({})
    setActionErrors([])
    setImportError('')
    setSuccessMessage(`${createdKeys.length} ${createdKeys.length === 1 ? 'task was' : 'tasks were'} created after confirmation.`)
  }

  return (
    <div>
      <PageHeader eyebrow="Manual structured import" title="Email intelligence inbox" description="Review structured email analysis and decide which suggested actions should become tasks. Nothing is created automatically." />

      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Import analysis</p><h2 className="mt-1 text-xl font-bold text-ink">Paste structured JSON</h2><p className="mt-1 text-sm text-slate-500">No email account or AI service is connected.</p></div>
          <button type="button" className="btn-secondary" onClick={() => { setJsonInput(SYNTHETIC_EMAIL_ANALYSIS_JSON); setImportError(''); setSuccessMessage('Synthetic sample loaded. Click Import analysis to preview it.') }}>Load synthetic sample</button>
        </div>
        <label className="label mt-5" htmlFor="email-analysis-json">Email analysis JSON</label>
        <textarea id="email-analysis-json" className="field min-h-64 resize-y font-mono text-xs leading-5" value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} placeholder={'{\n  "sourceId": "...",\n  "subject": null,\n  "suggestedActions": []\n}'} spellCheck={false} />
        {importError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700" role="alert">{importError}</p>}
        {successMessage && <p className="mt-3 inline-flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700" role="status"><CheckIcon className="h-4 w-4" />{successMessage}</p>}
        <div className="mt-4 flex justify-end"><button type="button" className="btn-primary" onClick={handleImport}>Import analysis</button></div>
      </section>

      {analyses.length > 1 && <div className="mt-6"><label className="label" htmlFor="imported-analysis">Imported analysis</label><select id="imported-analysis" className="field max-w-xl" value={activeAnalysis?.sourceId || ''} onChange={(event) => { setActiveSourceId(event.target.value); setSelection({}); setActionErrors([]) }}>{analyses.map((analysis) => <option key={analysis.sourceId} value={analysis.sourceId}>{analysis.subject || 'Unknown subject'} — {analysis.sourceId}</option>)}</select></div>}

      {activeAnalysis ? (
        <div className="mt-6 space-y-6">
          <EmailAnalysisDetails analysis={activeAnalysis} />
          <section className="card overflow-hidden">
            <div className="border-b border-slate-100 p-5 sm:flex sm:items-center sm:justify-between sm:p-6"><div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Suggested actions</p><h2 className="mt-1 text-xl font-bold text-ink">Choose what becomes a task</h2></div><p className="mt-2 text-sm text-slate-500 sm:mt-0">{activeAnalysis.suggestedActions.length} suggested</p></div>
            <div className="p-4 sm:p-6">
              {activeAnalysis.suggestedActions.length ? <div className="space-y-3">{activeAnalysis.suggestedActions.map((action) => {
                const key = emailActionKey(activeAnalysis.sourceId, action.id)
                return <SuggestedActionCard key={action.id} action={action} selected={Boolean(selection[key])} accepted={acceptedSet.has(key)} draft={selection[key]} hasError={actionErrors.includes(key)} onToggle={() => toggleAction(action)} onDraftChange={(draft) => { setSelection((current) => ({ ...current, [key]: draft })); setActionErrors((current) => current.filter((item) => item !== key)) }} />
              })}</div> : <EmptyState title="No suggested actions" description="This analysis contains information only, so there is nothing to convert into a task." />}
              {activeAnalysis.suggestedActions.length > 0 && <div className="mt-6 flex justify-end"><button type="button" className="btn-primary" onClick={createSelectedTasks}>Confirm and create selected tasks</button></div>}
            </div>
          </section>
        </div>
      ) : <div className="mt-6"><EmptyState title="No email analyses imported" description="Paste valid structured JSON or load the clearly labeled synthetic sample to begin." /></div>}
    </div>
  )
}

import { useId } from 'react'
import type { EmailSuggestedAction } from '../../types/email'
import { TASK_CATEGORIES, TASK_PRIORITIES, type TaskCategory, type TaskPriority } from '../../types/task'
import { formatLongDate } from '../../utils/date'
import { CheckIcon } from '../icons'

export interface ActionTaskDraft {
  title: string
  dueDate: string
  priority: TaskPriority | ''
  estimatedMinutes: string
  category: TaskCategory | ''
}

export function SuggestedActionCard({ action, selected, accepted, draft, hasError, onToggle, onDraftChange }: {
  action: EmailSuggestedAction
  selected: boolean
  accepted: boolean
  draft?: ActionTaskDraft
  hasError: boolean
  onToggle: () => void
  onDraftChange: (draft: ActionTaskDraft) => void
}) {
  const fieldId = useId()
  return (
    <article className={`rounded-2xl border p-4 sm:p-5 ${accepted ? 'border-brand-100 bg-brand-50/50' : selected ? 'border-brand-300 bg-white ring-2 ring-brand-500/10' : 'border-slate-100 bg-white'}`}>
      <div className="flex items-start gap-3">
        <input type="checkbox" className="mt-1 h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500" checked={selected || accepted} disabled={accepted} onChange={onToggle} aria-label={`Select action: ${action.title}`} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-bold text-ink">{action.title}</h3>{accepted && <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-700"><CheckIcon className="h-3.5 w-3.5" />Task created</span>}</div>
          <p className="mt-1 text-xs text-slate-500">Suggested action ID: {action.id}</p>
          <p className="mt-2 text-sm text-slate-600">{action.deadline ? `Suggested deadline: ${formatLongDate(action.deadline)}` : 'No deadline was provided.'}</p>
        </div>
      </div>

      {selected && !accepted && draft && (
        <div className="mt-5 border-t border-slate-100 pt-5">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-brand-600">Task details — confirm every field</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor={`${fieldId}-title`}>Task title</label><input id={`${fieldId}-title`} className="field" value={draft.title} onChange={(event) => onDraftChange({ ...draft, title: event.target.value })} /></div>
            <div><label className="label" htmlFor={`${fieldId}-date`}>Due date</label><input id={`${fieldId}-date`} type="date" className="field" value={draft.dueDate} onChange={(event) => onDraftChange({ ...draft, dueDate: event.target.value })} />{!action.deadline && <p className="mt-1.5 text-xs text-slate-500">Required because the analysis supplied no deadline.</p>}</div>
            <div><label className="label" htmlFor={`${fieldId}-priority`}>Priority</label><select id={`${fieldId}-priority`} className="field" value={draft.priority} onChange={(event) => onDraftChange({ ...draft, priority: event.target.value as TaskPriority | '' })}><option value="">Choose priority</option>{TASK_PRIORITIES.map((value) => <option key={value}>{value}</option>)}</select></div>
            <div><label className="label" htmlFor={`${fieldId}-duration`}>Estimated minutes <span className="font-normal text-slate-400">(optional)</span></label><input id={`${fieldId}-duration`} min="1" max="1440" type="number" className="field" value={draft.estimatedMinutes} onChange={(event) => onDraftChange({ ...draft, estimatedMinutes: event.target.value })} placeholder="N/A" /></div>
            <div><label className="label" htmlFor={`${fieldId}-category`}>Category</label><input id={`${fieldId}-category`} list={`${fieldId}-category-options`} className="field" value={draft.category} onChange={(event) => onDraftChange({ ...draft, category: event.target.value as TaskCategory })} placeholder="Type any category" /><datalist id={`${fieldId}-category-options`}>{TASK_CATEGORIES.map((value) => <option key={value} value={value} />)}</datalist></div>
          </div>
          {hasError && <p className="mt-3 text-sm font-medium text-red-600" role="alert">Complete the title, due date, priority, and category. If provided, duration must be at least 1 minute.</p>}
        </div>
      )}
    </article>
  )
}

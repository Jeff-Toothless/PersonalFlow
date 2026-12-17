import type { Task } from '../../types/task'
import { formatShortDate, formatTime, todayKey } from '../../utils/date'
import { CheckIcon, ClockIcon, EditIcon, TrashIcon } from '../icons'

const priorityStyles = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-sky-50 text-sky-700',
}

export function TaskItem({ task, onToggle, onEdit, onDelete, compact = false }: { task: Task; onToggle?: () => void; onEdit?: () => void; onDelete?: () => void; compact?: boolean }) {
  const overdue = !task.completed && task.dueDate < todayKey()
  return (
    <article className={`group flex gap-3 rounded-2xl border p-4 transition-colors ${task.completed ? 'border-slate-100 bg-slate-50/70' : overdue ? 'border-red-100 bg-red-50/40' : 'border-slate-100 bg-white hover:border-brand-100'}`}>
      {onToggle ? <button type="button" onClick={onToggle} className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors ${task.completed ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white hover:border-brand-500'}`} aria-label={task.completed ? `Reopen ${task.title}` : `Complete ${task.title}`}>{task.completed && <CheckIcon className="h-4 w-4" />}</button> : <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 ${task.completed ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'}`} aria-hidden="true">{task.completed && <CheckIcon className="h-4 w-4" />}</span>}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className={`font-semibold leading-6 ${task.completed ? 'text-slate-400 line-through' : 'text-ink'}`}>{task.title}</h3>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${priorityStyles[task.priority]}`}>{task.priority}</span>
        </div>
        {!compact && task.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{task.description}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className={overdue ? 'font-semibold text-red-600' : ''}>{overdue ? 'Overdue · ' : ''}{formatShortDate(task.dueDate)} · {formatTime(task.dueTime)}</span>
          <span className="inline-flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" />{task.estimatedMinutes == null ? 'N/A' : `${task.estimatedMinutes} min`}</span>
          {task.category && <span>{task.category}</span>}
          {task.people && <span>With {task.people}</span>}
          {task.location && <span>At {task.location}</span>}
          {task.source?.kind === 'email-analysis' && <span title={task.source.sourceReference || task.source.sourceId}>From email</span>}
        </div>
      </div>
      {!compact && (onEdit || onDelete) && <div className="flex shrink-0 items-start gap-1">
        {onEdit && <button type="button" onClick={onEdit} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label={`Edit ${task.title}`}><EditIcon className="h-4 w-4" /></button>}
        {onDelete && <button type="button" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${task.title}`}><TrashIcon className="h-4 w-4" /></button>}
      </div>}
    </article>
  )
}

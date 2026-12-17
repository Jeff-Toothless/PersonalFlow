import type { ReviewSession } from '../../types/study'
import { formatLongDate, todayKey } from '../../utils/date'
import { CheckIcon, ClockIcon } from '../icons'

export function ReviewSessionItem({ session, onToggle }: { session: ReviewSession; onToggle?: () => void }) {
  const today = todayKey()
  const overdue = session.status === 'pending' && session.reviewDate < today
  const dueToday = session.status === 'pending' && session.reviewDate === today
  return (
    <article className={`rounded-2xl border p-4 sm:p-5 ${session.status === 'completed' ? 'border-slate-100 bg-slate-50/70' : overdue ? 'border-red-200 bg-red-50/50' : dueToday ? 'border-amber-200 bg-amber-50/50' : 'border-slate-100 bg-white'}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{session.course}</p>{overdue && <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-red-700">Overdue</span>}{dueToday && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700">Due today</span>}{session.status === 'completed' && <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700">Completed</span>}</div>
          <h3 className={`mt-1 font-bold ${session.status === 'completed' ? 'text-slate-500' : 'text-ink'}`}>{session.topic}</h3>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500"><span>{formatLongDate(session.reviewDate)}</span><span className="inline-flex items-center gap-1"><ClockIcon className="h-3.5 w-3.5" />{session.estimatedMinutes} min</span><span>Review {session.sequence} of 4</span></div>
        </div>
        {onToggle ? session.status === 'pending' ? <button type="button" onClick={onToggle} className="btn-secondary shrink-0 gap-2" aria-label={`Complete review ${session.sequence} for ${session.topic}`}><CheckIcon className="h-4 w-4" />Mark complete</button> : <button type="button" onClick={onToggle} className="btn-secondary shrink-0" aria-label={`Reopen review ${session.sequence} for ${session.topic}`}>Reopen</button> : <span className={`inline-flex shrink-0 items-center gap-2 text-sm font-semibold ${session.status === 'completed' ? 'text-brand-700' : 'text-slate-500'}`}>{session.status === 'completed' && <CheckIcon className="h-4 w-4" />}{session.status === 'completed' ? 'Done' : 'Pending'}</span>}
      </div>
    </article>
  )
}

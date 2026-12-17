import type { PlannerEvent } from '../../types/event'
import { formatLongDate, formatTime } from '../../utils/date'
import { CalendarIcon, EditIcon, TrashIcon } from '../icons'

function eventSchedule(event: PlannerEvent): string {
  const hasSpecificTime = Boolean(event.startTime && event.endTime)
  if (event.startDate === event.endDate) return hasSpecificTime
    ? `${formatLongDate(event.startDate)} · ${formatTime(event.startTime)}–${formatTime(event.endTime)}`
    : `${formatLongDate(event.startDate)} · No specific time`
  return hasSpecificTime
    ? `${formatLongDate(event.startDate)}, ${formatTime(event.startTime)} → ${formatLongDate(event.endDate)}, ${formatTime(event.endTime)}`
    : `${formatLongDate(event.startDate)} → ${formatLongDate(event.endDate)} · No specific time`
}

export function EventItem({ event, onEdit, onDelete, compact = false }: { event: PlannerEvent; onEdit?: () => void; onDelete?: () => void; compact?: boolean }) {
  return (
    <article className="flex gap-3 rounded-2xl border border-violet-100 bg-violet-50/40 p-4">
      <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-violet-100 text-violet-700"><CalendarIcon className="h-4 w-4" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="font-semibold leading-6 text-ink">{event.title}</h3><span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold text-violet-700">Event</span></div>
        {!compact && event.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">{event.description}</p>}
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500"><span>{eventSchedule(event)}</span>{event.category && <span>{event.category}</span>}{event.people && <span>With {event.people}</span>}{event.location && <span>At {event.location}</span>}</div>
      </div>
      {(onEdit || onDelete) && <div className="flex shrink-0 items-start gap-1">{onEdit && <button type="button" onClick={onEdit} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-white hover:text-ink" aria-label={`Edit ${event.title}`}><EditIcon className="h-4 w-4" /></button>}{onDelete && <button type="button" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${event.title}`}><TrashIcon className="h-4 w-4" /></button>}</div>}
    </article>
  )
}

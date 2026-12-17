import type { LearningRecord } from '../../types/study'
import { formatLongDate } from '../../utils/date'
import { EditIcon, TrashIcon } from '../icons'

const confidenceStyles = { low: 'bg-red-50 text-red-700', medium: 'bg-amber-50 text-amber-700', high: 'bg-brand-50 text-brand-700' }

export function LearningRecordItem({ record, onEdit, onDelete }: { record: LearningRecord; onEdit: () => void; onDelete: () => void }) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wider text-brand-600">{record.course}</p><h3 className="mt-1 text-lg font-bold text-ink">{record.topic}</h3></div>
        <div className="flex shrink-0 gap-1"><button type="button" onClick={onEdit} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink" aria-label={`Edit ${record.topic}`}><EditIcon className="h-4 w-4" /></button><button type="button" onClick={onDelete} className="grid h-9 w-9 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${record.topic}`}><TrashIcon className="h-4 w-4" /></button></div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500"><span>{formatLongDate(record.learningDate)}</span><span className={`rounded-full px-2.5 py-1 font-semibold capitalize ${confidenceStyles[record.confidence]}`}>{record.confidence} confidence</span></div>
      {record.notes && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-600">{record.notes}</p>}
    </article>
  )
}

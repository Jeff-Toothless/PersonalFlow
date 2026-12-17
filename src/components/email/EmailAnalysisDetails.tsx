import type { EmailAnalysis } from '../../types/email'
import { formatLongDate } from '../../utils/date'

const priorityStyles = {
  High: 'bg-red-50 text-red-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-sky-50 text-sky-700',
  Unknown: 'bg-slate-100 text-slate-600',
}

export function EmailAnalysisDetails({ analysis }: { analysis: EmailAnalysis }) {
  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Imported analysis</p>
            <h2 className="mt-2 text-2xl font-bold text-ink">{analysis.subject || 'Unknown subject'}</h2>
            <p className="mt-2 text-sm text-slate-500">From: {analysis.sender || 'Unknown sender'}</p>
          </div>
          <span className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[analysis.priority]}`}>{analysis.priority} priority</span>
        </div>
        <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <p><span className="font-semibold text-slate-700">Source ID:</span> {analysis.sourceId}</p>
          {analysis.sourceReference && <p className="mt-1 break-all"><span className="font-semibold text-slate-700">Reference:</span> {analysis.sourceReference}</p>}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Summary</p>
          <p className="mt-3 text-sm leading-6 text-slate-600">{analysis.summary || 'No summary was provided.'}</p>
        </section>
        <section className="card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Key information</p>
          {analysis.keyInformation.length ? <ul className="mt-3 space-y-2">{analysis.keyInformation.map((item, index) => <li key={`${item}-${index}`} className="flex gap-3 text-sm leading-6 text-slate-600"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{item}</li>)}</ul> : <p className="mt-3 text-sm text-slate-500">No key information was provided.</p>}
        </section>
      </div>

      <section className="card p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Important dates</p>
        {analysis.importantDates.length ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{analysis.importantDates.map((item, index) => <div key={`${item.description}-${index}`} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"><p className="font-semibold text-ink">{item.description}</p><p className="mt-1 text-sm text-slate-500">{item.date ? formatLongDate(item.date) : 'Date unknown'}</p></div>)}</div> : <p className="mt-3 text-sm text-slate-500">No important dates were provided.</p>}
      </section>
    </div>
  )
}

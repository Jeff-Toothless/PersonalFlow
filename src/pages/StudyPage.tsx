import { useMemo, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { PlusIcon } from '../components/icons'
import { LearningRecordForm } from '../components/study/LearningRecordForm'
import { LearningRecordItem } from '../components/study/LearningRecordItem'
import { ReviewSessionItem } from '../components/study/ReviewSessionItem'
import { useStudy } from '../context/StudyContext'
import type { LearningRecord, LearningRecordInput } from '../types/study'
import { todayKey } from '../utils/date'

type StudyView = 'Reviews' | 'Learning log'

export function StudyPage() {
  const { learningRecords, reviewSessions, createLearningRecord, updateLearningRecord, deleteLearningRecord, toggleReviewSession } = useStudy()
  const [view, setView] = useState<StudyView>('Reviews')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<LearningRecord | undefined>()
  const today = todayKey()

  const sortedReviews = useMemo(() => [...reviewSessions].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'pending' ? -1 : 1
    return a.reviewDate.localeCompare(b.reviewDate) || a.course.localeCompare(b.course)
  }), [reviewSessions])
  const sortedRecords = useMemo(() => [...learningRecords].sort((a, b) => b.learningDate.localeCompare(a.learningDate) || b.createdAt.localeCompare(a.createdAt)), [learningRecords])
  const dueToday = reviewSessions.filter((session) => session.status === 'pending' && session.reviewDate === today).length
  const overdue = reviewSessions.filter((session) => session.status === 'pending' && session.reviewDate < today).length
  const completed = reviewSessions.filter((session) => session.status === 'completed').length

  function closeForm() { setFormOpen(false); setEditing(undefined) }
  function submit(input: LearningRecordInput) { editing ? updateLearningRecord(editing.id, input) : createLearningRecord(input); closeForm() }
  function confirmDelete(record: LearningRecord) {
    if (window.confirm(`Delete “${record.topic}” and its review sessions? This cannot be undone.`)) deleteLearningRecord(record.id)
  }

  return (
    <div>
      <PageHeader eyebrow="Rule-based review planning" title="Study with a steady rhythm." description="Log what you learn and follow a transparent review schedule based on your confidence—not an AI recommendation." action={<button type="button" className="btn-primary gap-2" onClick={() => setFormOpen(true)}><PlusIcon className="h-5 w-5" />Log learning</button>} />
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Review summary">
        <div className="card p-5"><p className="text-sm font-medium text-slate-500">Due today</p><p className="mt-2 text-3xl font-bold text-amber-600">{dueToday}</p><p className="mt-1 text-xs text-slate-400">reviews scheduled today</p></div>
        <div className="card p-5"><p className="text-sm font-medium text-slate-500">Overdue</p><p className={`mt-2 text-3xl font-bold ${overdue ? 'text-red-600' : 'text-ink'}`}>{overdue}</p><p className="mt-1 text-xs text-slate-400">still visible in your queue</p></div>
        <div className="card p-5"><p className="text-sm font-medium text-slate-500">Completed</p><p className="mt-2 text-3xl font-bold text-brand-600">{completed}</p><p className="mt-1 text-xs text-slate-400">review sessions finished</p></div>
      </section>
      <section className="card mt-6 overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Study view">{(['Reviews', 'Learning log'] as StudyView[]).map((value) => <button key={value} type="button" onClick={() => setView(value)} className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${view === value ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'}`}>{value}</button>)}</div>
          <p className="text-sm text-slate-500">{view === 'Reviews' ? `${reviewSessions.length} review sessions` : `${learningRecords.length} learning records`}</p>
        </div>
        <div className="p-4 sm:p-6">
          {view === 'Reviews' ? (
            sortedReviews.length ? <div className="space-y-3">{sortedReviews.map((session) => <ReviewSessionItem key={session.id} session={session} onToggle={() => toggleReviewSession(session.id)} />)}</div> : <EmptyState title="No reviews scheduled" description="Log something you learned and PersonalFlow will create four transparent, rule-based review sessions." action={<button type="button" className="btn-primary" onClick={() => setFormOpen(true)}>Log your first topic</button>} />
          ) : sortedRecords.length ? (
            <div className="grid gap-3 xl:grid-cols-2">{sortedRecords.map((record) => <LearningRecordItem key={record.id} record={record} onEdit={() => { setEditing(record); setFormOpen(true) }} onDelete={() => confirmDelete(record)} />)}</div>
          ) : <EmptyState title="Your learning log is empty" description="Capture a course, topic, confidence level, and notes to start building review history." action={<button type="button" className="btn-primary" onClick={() => setFormOpen(true)}>Create a learning record</button>} />}
        </div>
      </section>
      {formOpen && <LearningRecordForm record={editing} onSubmit={submit} onClose={closeForm} />}
    </div>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import type { LearningRecord, LearningRecordInput } from '../../types/study'
import { CONFIDENCE_LEVELS } from '../../types/study'
import { todayKey } from '../../utils/date'
import { CloseIcon } from '../icons'

function initialValues(record?: LearningRecord): LearningRecordInput {
  return record
    ? { course: record.course, topic: record.topic, learningDate: record.learningDate, notes: record.notes, confidence: record.confidence }
    : { course: '', topic: '', learningDate: todayKey(), notes: '', confidence: 'medium' }
}

export function LearningRecordForm({ record, onSubmit, onClose }: { record?: LearningRecord; onSubmit: (input: LearningRecordInput) => void; onClose: () => void }) {
  const [values, setValues] = useState<LearningRecordInput>(() => initialValues(record))
  const [errors, setErrors] = useState<{ course?: string; topic?: string; learningDate?: string }>({})

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', handleKey); document.body.style.overflow = '' }
  }, [onClose])

  function submit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = {
      course: values.course.trim() ? undefined : 'Please enter a course name.',
      topic: values.topic.trim() ? undefined : 'Please enter a topic.',
      learningDate: values.learningDate ? undefined : 'Please choose a learning date.',
    }
    setErrors(nextErrors)
    if (nextErrors.course || nextErrors.topic || nextErrors.learningDate) return
    onSubmit({ ...values, course: values.course.trim(), topic: values.topic.trim(), notes: values.notes.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="learning-form-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">{record ? 'Update learning' : 'Capture learning'}</p><h2 id="learning-form-title" className="mt-1 text-2xl font-bold text-ink">{record ? 'Edit learning record' : 'New learning record'}</h2></div>
          <button type="button" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Close learning record form"><CloseIcon /></button>
        </div>
        <form onSubmit={submit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="course">Course</label>
              <input id="course" autoFocus className={`field ${errors.course ? 'border-red-400' : ''}`} value={values.course} onChange={(event) => { setValues({ ...values, course: event.target.value }); setErrors({ ...errors, course: undefined }) }} placeholder="e.g. CS2040 Data Structures" aria-invalid={Boolean(errors.course)} aria-describedby={errors.course ? 'course-error' : undefined} />
              {errors.course && <p id="course-error" className="mt-1.5 text-sm text-red-600" role="alert">{errors.course}</p>}
            </div>
            <div>
              <label className="label" htmlFor="topic">Topic</label>
              <input id="topic" className={`field ${errors.topic ? 'border-red-400' : ''}`} value={values.topic} onChange={(event) => { setValues({ ...values, topic: event.target.value }); setErrors({ ...errors, topic: undefined }) }} placeholder="e.g. AVL tree rotations" aria-invalid={Boolean(errors.topic)} aria-describedby={errors.topic ? 'topic-error' : undefined} />
              {errors.topic && <p id="topic-error" className="mt-1.5 text-sm text-red-600" role="alert">{errors.topic}</p>}
            </div>
            <div><label className="label" htmlFor="learning-date">Learning date</label><input id="learning-date" required type="date" className={`field ${errors.learningDate ? 'border-red-400' : ''}`} value={values.learningDate} onChange={(event) => { setValues({ ...values, learningDate: event.target.value }); setErrors({ ...errors, learningDate: undefined }) }} aria-invalid={Boolean(errors.learningDate)} aria-describedby={errors.learningDate ? 'learning-date-error' : undefined} />{errors.learningDate && <p id="learning-date-error" className="mt-1.5 text-sm text-red-600" role="alert">{errors.learningDate}</p>}</div>
            <div><label className="label" htmlFor="confidence">Confidence</label><select id="confidence" className="field capitalize" value={values.confidence} onChange={(event) => setValues({ ...values, confidence: event.target.value as LearningRecordInput['confidence'] })}>{CONFIDENCE_LEVELS.map((level) => <option key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</option>)}</select></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="learning-notes">Notes</label><textarea id="learning-notes" className="field min-h-32 resize-y" value={values.notes} onChange={(event) => setValues({ ...values, notes: event.target.value })} placeholder="What did you learn? What is still unclear?" /></div>
          </div>
          <p className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-xs leading-5 text-brand-700">Four review sessions will be scheduled using the selected confidence rule. These are fixed provisional rules, not AI recommendations.</p>
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">{record ? 'Save changes' : 'Create record'}</button></div>
        </form>
      </section>
    </div>
  )
}

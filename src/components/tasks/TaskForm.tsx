import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useFormDraft } from '../../hooks/useFormDraft'
import { useUnsavedChangesProtection } from '../../hooks/useUnsavedChangesProtection'
import type { Task, TaskInput } from '../../types/task'
import { TASK_CATEGORIES, TASK_PRIORITIES } from '../../types/task'
import { todayKey } from '../../utils/date'
import { CloseIcon } from '../icons'
import { UnsavedChangesDialog } from '../UnsavedChangesDialog'

const DEFAULT_DEADLINE_TIME = '09:00'

interface TaskFormDraft extends Omit<TaskInput, 'dueTime'> {
  hasSpecificTime: boolean
  dueTime: string
}

function initialValues(task?: Task): TaskFormDraft {
  return task
    ? { title: task.title, description: task.description || '', dueDate: task.dueDate, hasSpecificTime: Boolean(task.dueTime), dueTime: task.dueTime || DEFAULT_DEADLINE_TIME, priority: task.priority, estimatedMinutes: task.estimatedMinutes, category: task.category, people: task.people || '', location: task.location || '', source: task.source }
    : { title: '', description: '', dueDate: todayKey(), hasSpecificTime: false, dueTime: DEFAULT_DEADLINE_TIME, priority: 'Medium', estimatedMinutes: undefined, category: 'Academic', people: '', location: '' }
}

function normalizeDraft(draft: TaskFormDraft): TaskInput {
  return {
    title: draft.title.trim(), description: draft.description?.trim() || undefined,
    dueDate: draft.dueDate, dueTime: draft.hasSpecificTime ? draft.dueTime : undefined,
    priority: draft.priority, estimatedMinutes: draft.estimatedMinutes, category: draft.category.trim(),
    people: draft.people?.trim() || undefined, location: draft.location?.trim() || undefined, source: draft.source,
  }
}

export function TaskForm({ task, onSubmit, onClose }: { task?: Task; onSubmit: (input: TaskInput) => void; onClose: () => void }) {
  const normalize = useCallback(normalizeDraft, [])
  const { draft, setDraft, isDirty } = useFormDraft(initialValues(task), normalize)
  const [errors, setErrors] = useState<{ title?: string; dueDate?: string; time?: string; category?: string; duration?: string; save?: string }>({})
  const lastSpecificTime = useRef(draft.dueTime)
  const { confirmOpen, requestClose, keepEditing, discardChanges } = useUnsavedChangesProtection(isDirty, onClose)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function setSpecificTime(enabled: boolean) {
    setDraft((current) => {
      if (!enabled && current.hasSpecificTime) lastSpecificTime.current = current.dueTime
      return { ...current, hasSpecificTime: enabled, dueTime: enabled ? lastSpecificTime.current || DEFAULT_DEADLINE_TIME : current.dueTime }
    })
    setErrors((current) => ({ ...current, time: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = normalizeDraft(draft)
    const nextErrors = {
      title: input.title ? undefined : 'Please enter a task title.',
      dueDate: input.dueDate ? undefined : 'Please choose a due date.',
      time: draft.hasSpecificTime && !input.dueTime ? 'Choose a complete deadline time.' : undefined,
      category: input.category ? undefined : 'Please enter a category.',
      duration: input.estimatedMinutes !== undefined && (!Number.isFinite(input.estimatedMinutes) || input.estimatedMinutes < 1) ? 'Duration must be at least 1 minute.' : undefined,
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return
    try { onSubmit(input) }
    catch (error) { setErrors((current) => ({ ...current, save: error instanceof Error ? error.message : 'The task could not be saved. Your draft is still here.' })) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) requestClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="task-form-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-3xl sm:p-7">
        <div className="mb-6 flex items-center justify-between">
          <div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">{task ? 'Update details' : 'Plan your time'}</p><h2 id="task-form-title" className="mt-1 text-2xl font-bold text-ink">{task ? 'Edit task' : 'New task'}</h2></div>
          <button type="button" onClick={requestClose} className="grid h-11 w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Close form"><CloseIcon /></button>
        </div>
        <form onSubmit={submit} noValidate>
          <div><label className="label" htmlFor="task-title">Task title</label><input id="task-title" autoFocus className={`field ${errors.title ? 'border-red-400' : ''}`} value={draft.title} onChange={(event) => { setDraft((current) => ({ ...current, title: event.target.value })); setErrors((current) => ({ ...current, title: undefined, save: undefined })) }} placeholder="e.g. Review database lecture" aria-invalid={Boolean(errors.title)} />{errors.title && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.title}</p>}</div>
          <div className="mt-5"><label className="label" htmlFor="task-description">Description <span className="font-normal text-slate-400">(optional)</span></label><textarea id="task-description" className="field min-h-24 resize-y" value={draft.description || ''} onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))} placeholder="Add context or future-searchable hashtags such as #assignment" /></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="due-date">Due date</label><input id="due-date" required type="date" className={`field ${errors.dueDate ? 'border-red-400' : ''}`} value={draft.dueDate} onChange={(event) => { setDraft((current) => ({ ...current, dueDate: event.target.value })); setErrors((current) => ({ ...current, dueDate: undefined })) }} />{errors.dueDate && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.dueDate}</p>}</div>
            <div className="sm:col-span-2"><label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-ink"><input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500" checked={draft.hasSpecificTime} onChange={(event) => setSpecificTime(event.target.checked)} />Set a specific deadline time</label></div>
            {draft.hasSpecificTime && <div><label className="label" htmlFor="due-time">Deadline time</label><input id="due-time" type="time" className={`field ${errors.time ? 'border-red-400' : ''}`} value={draft.dueTime} onChange={(event) => { lastSpecificTime.current = event.target.value; setDraft((current) => ({ ...current, dueTime: event.target.value })); setErrors((current) => ({ ...current, time: undefined })) }} />{errors.time && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.time}</p>}</div>}
            <div><label className="label" htmlFor="priority">Priority</label><select id="priority" className="field" value={draft.priority} onChange={(event) => setDraft((current) => ({ ...current, priority: event.target.value as TaskInput['priority'] }))}>{TASK_PRIORITIES.map((value) => <option key={value}>{value}</option>)}</select></div>
            <div><label className="label" htmlFor="duration">Estimated minutes <span className="font-normal text-slate-400">(optional)</span></label><input id="duration" min="1" max="1440" type="number" className={`field ${errors.duration ? 'border-red-400' : ''}`} value={draft.estimatedMinutes ?? ''} onChange={(event) => { setDraft((current) => ({ ...current, estimatedMinutes: event.target.value ? Number(event.target.value) : undefined })); setErrors((current) => ({ ...current, duration: undefined })) }} placeholder="N/A" />{errors.duration && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.duration}</p>}</div>
            <div className="sm:col-span-2"><label className="label" htmlFor="category">Category</label><input id="category" list="task-category-suggestions" className={`field ${errors.category ? 'border-red-400' : ''}`} value={draft.category} onChange={(event) => { setDraft((current) => ({ ...current, category: event.target.value })); setErrors((current) => ({ ...current, category: undefined })) }} placeholder="Type any category" /><datalist id="task-category-suggestions">{TASK_CATEGORIES.map((value) => <option key={value} value={value} />)}</datalist>{errors.category && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.category}</p>}</div>
            <div><label className="label" htmlFor="people">People <span className="font-normal text-slate-400">(optional)</span></label><input id="people" className="field" value={draft.people || ''} onChange={(event) => setDraft((current) => ({ ...current, people: event.target.value }))} placeholder="e.g. Alex, project team" /></div>
            <div><label className="label" htmlFor="location">Location <span className="font-normal text-slate-400">(optional)</span></label><input id="location" className="field" value={draft.location || ''} onChange={(event) => setDraft((current) => ({ ...current, location: event.target.value }))} placeholder="e.g. COM3-01-20" /></div>
          </div>
          {errors.save && <p className="mt-4 text-sm font-medium text-red-600" role="alert">{errors.save}</p>}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={requestClose} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">{task ? 'Save changes' : 'Create task'}</button></div>
        </form>
      </section>
      {confirmOpen && <UnsavedChangesDialog onKeepEditing={keepEditing} onDiscard={discardChanges} />}
    </div>
  )
}

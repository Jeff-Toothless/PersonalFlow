import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { useFormDraft } from '../../hooks/useFormDraft'
import { useUnsavedChangesProtection } from '../../hooks/useUnsavedChangesProtection'
import type { PlannerEvent, PlannerEventInput } from '../../types/event'
import { TASK_CATEGORIES } from '../../types/task'
import { localDateTimeKey, todayKey } from '../../utils/date'
import { CloseIcon } from '../icons'
import { UnsavedChangesDialog } from '../UnsavedChangesDialog'

const DEFAULT_START_TIME = '09:00'
const DEFAULT_END_TIME = '10:00'

interface EventFormDraft extends Omit<PlannerEventInput, 'startTime' | 'endTime'> {
  hasSpecificTime: boolean
  startTime: string
  endTime: string
}

function initialValues(event?: PlannerEvent): EventFormDraft {
  const hasSpecificTime = Boolean(event?.startTime && event?.endTime)
  return event
    ? { title: event.title, description: event.description || '', startDate: event.startDate, hasSpecificTime, startTime: event.startTime || DEFAULT_START_TIME, endDate: event.endDate, endTime: event.endTime || DEFAULT_END_TIME, category: event.category, people: event.people || '', location: event.location || '' }
    : { title: '', description: '', startDate: todayKey(), hasSpecificTime: false, startTime: DEFAULT_START_TIME, endDate: todayKey(), endTime: DEFAULT_END_TIME, category: 'Personal', people: '', location: '' }
}

function normalizeDraft(draft: EventFormDraft): PlannerEventInput {
  return {
    title: draft.title.trim(), description: draft.description?.trim() || undefined,
    startDate: draft.startDate, startTime: draft.hasSpecificTime ? draft.startTime : undefined,
    endDate: draft.endDate, endTime: draft.hasSpecificTime ? draft.endTime : undefined,
    category: draft.category.trim(), people: draft.people?.trim() || undefined, location: draft.location?.trim() || undefined,
  }
}

export function EventForm({ event, onSubmit, onClose }: { event?: PlannerEvent; onSubmit: (input: PlannerEventInput) => void; onClose: () => void }) {
  const normalize = useCallback(normalizeDraft, [])
  const { draft, setDraft, isDirty } = useFormDraft(initialValues(event), normalize)
  const [errors, setErrors] = useState<{ title?: string; start?: string; end?: string; category?: string; save?: string }>({})
  const previousTimes = useRef({ startTime: draft.startTime, endTime: draft.endTime })
  const { confirmOpen, requestClose, keepEditing, discardChanges } = useUnsavedChangesProtection(isDirty, onClose)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  function setSpecificTime(enabled: boolean) {
    setDraft((current) => {
      if (!enabled && current.hasSpecificTime) previousTimes.current = { startTime: current.startTime, endTime: current.endTime }
      return {
        ...current,
        hasSpecificTime: enabled,
        startTime: enabled ? previousTimes.current.startTime || DEFAULT_START_TIME : current.startTime,
        endTime: enabled ? previousTimes.current.endTime || DEFAULT_END_TIME : current.endTime,
      }
    })
    setErrors((current) => ({ ...current, start: undefined, end: undefined }))
  }

  function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault()
    const input = normalizeDraft(draft)
    const hasDates = Boolean(input.startDate && input.endDate)
    const invalidDateRange = hasDates && input.endDate < input.startDate
    const invalidTimedRange = draft.hasSpecificTime && Boolean(input.startTime && input.endTime) && localDateTimeKey(input.endDate, input.endTime!) <= localDateTimeKey(input.startDate, input.startTime!)
    const nextErrors = {
      title: input.title ? undefined : 'Please enter an event title.',
      start: !input.startDate ? 'Choose a start date.' : draft.hasSpecificTime && !input.startTime ? 'Choose a complete start time.' : undefined,
      end: !input.endDate ? 'Choose an end date.' : draft.hasSpecificTime && !input.endTime ? 'Choose a complete end time.' : invalidDateRange ? 'Event end date must not be before its start date.' : invalidTimedRange ? 'Event end must be after its start.' : undefined,
      category: input.category ? undefined : 'Please enter a category.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return
    try { onSubmit(input) }
    catch (error) { setErrors((current) => ({ ...current, save: error instanceof Error ? error.message : 'The event could not be saved. Your draft is still here.' })) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(mouseEvent) => { if (mouseEvent.target === mouseEvent.currentTarget) requestClose() }}>
      <section role="dialog" aria-modal="true" aria-labelledby="event-form-title" className="max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-2xl sm:rounded-3xl sm:p-7">
        <div className="mb-6 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Scheduled occurrence</p><h2 id="event-form-title" className="mt-1 text-2xl font-bold text-ink">{event ? 'Edit event' : 'New event'}</h2></div><button type="button" onClick={requestClose} className="grid h-11 w-11 place-items-center rounded-full text-slate-500 hover:bg-slate-100" aria-label="Close event form"><CloseIcon /></button></div>
        <form onSubmit={submit} noValidate>
          <div><label className="label" htmlFor="event-title">Event title</label><input id="event-title" autoFocus className={`field ${errors.title ? 'border-red-400' : ''}`} value={draft.title} onChange={(changeEvent) => { setDraft((current) => ({ ...current, title: changeEvent.target.value })); setErrors((current) => ({ ...current, title: undefined, save: undefined })) }} placeholder="e.g. Project consultation" />{errors.title && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.title}</p>}</div>
          <div className="mt-5"><label className="label" htmlFor="event-description">Description <span className="font-normal text-slate-400">(optional)</span></label><textarea id="event-description" className="field min-h-24 resize-y" value={draft.description || ''} onChange={(changeEvent) => setDraft((current) => ({ ...current, description: changeEvent.target.value }))} placeholder="Add context or future-searchable hashtags" /></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="event-start-date">Start date</label><input id="event-start-date" type="date" className={`field ${errors.start ? 'border-red-400' : ''}`} value={draft.startDate} onChange={(changeEvent) => { setDraft((current) => ({ ...current, startDate: changeEvent.target.value })); setErrors((current) => ({ ...current, start: undefined, end: undefined })) }} />{errors.start && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.start}</p>}</div>
            <div><label className="label" htmlFor="event-end-date">End date</label><input id="event-end-date" type="date" className={`field ${errors.end ? 'border-red-400' : ''}`} value={draft.endDate} onChange={(changeEvent) => { setDraft((current) => ({ ...current, endDate: changeEvent.target.value })); setErrors((current) => ({ ...current, end: undefined })) }} />{errors.end && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.end}</p>}</div>
            <div className="sm:col-span-2"><label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-ink"><input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500" checked={draft.hasSpecificTime} onChange={(changeEvent) => setSpecificTime(changeEvent.target.checked)} />Set specific start and end times</label></div>
            {draft.hasSpecificTime && <><div><label className="label" htmlFor="event-start-time">Start time</label><input id="event-start-time" type="time" className={`field ${errors.start ? 'border-red-400' : ''}`} value={draft.startTime} onChange={(changeEvent) => { previousTimes.current.startTime = changeEvent.target.value; setDraft((current) => ({ ...current, startTime: changeEvent.target.value })); setErrors((current) => ({ ...current, start: undefined, end: undefined })) }} /></div><div><label className="label" htmlFor="event-end-time">End time</label><input id="event-end-time" type="time" className={`field ${errors.end ? 'border-red-400' : ''}`} value={draft.endTime} onChange={(changeEvent) => { previousTimes.current.endTime = changeEvent.target.value; setDraft((current) => ({ ...current, endTime: changeEvent.target.value })); setErrors((current) => ({ ...current, end: undefined })) }} /></div></>}
            <div className="sm:col-span-2"><label className="label" htmlFor="event-category">Category</label><input id="event-category" list="event-category-suggestions" className={`field ${errors.category ? 'border-red-400' : ''}`} value={draft.category} onChange={(changeEvent) => { setDraft((current) => ({ ...current, category: changeEvent.target.value })); setErrors((current) => ({ ...current, category: undefined })) }} placeholder="Type any category" /><datalist id="event-category-suggestions">{TASK_CATEGORIES.map((category) => <option key={category} value={category} />)}</datalist>{errors.category && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.category}</p>}</div>
            <div><label className="label" htmlFor="event-people">People <span className="font-normal text-slate-400">(optional)</span></label><input id="event-people" className="field" value={draft.people || ''} onChange={(changeEvent) => setDraft((current) => ({ ...current, people: changeEvent.target.value }))} placeholder="e.g. Study group" /></div>
            <div><label className="label" htmlFor="event-location">Location <span className="font-normal text-slate-400">(optional)</span></label><input id="event-location" className="field" value={draft.location || ''} onChange={(changeEvent) => setDraft((current) => ({ ...current, location: changeEvent.target.value }))} placeholder="e.g. COM3-01-20" /></div>
          </div>
          {errors.save && <p className="mt-4 text-sm font-medium text-red-600" role="alert">{errors.save}</p>}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={requestClose} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">{event ? 'Save changes' : 'Create event'}</button></div>
        </form>
      </section>
      {confirmOpen && <UnsavedChangesDialog onKeepEditing={keepEditing} onDiscard={discardChanges} />}
    </div>
  )
}

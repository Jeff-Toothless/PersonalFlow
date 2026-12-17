import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadEvents, saveEvents } from '../services/eventStorage'
import type { PlannerEvent, PlannerEventInput } from '../types/event'
import { localDateTimeKey } from '../utils/date'

interface EventContextValue {
  events: PlannerEvent[]
  createEvent: (input: PlannerEventInput) => PlannerEvent
  updateEvent: (id: string, input: PlannerEventInput) => void
  deleteEvent: (id: string) => void
}

const EventContext = createContext<EventContextValue | null>(null)

function cleanEventInput(input: PlannerEventInput): PlannerEventInput {
  const title = input.title.trim()
  const category = input.category.trim()
  if (!title) throw new Error('Event title is required')
  if (!input.startDate || !input.endDate) throw new Error('Event start and end dates are required')
  if (input.endDate < input.startDate) throw new Error('Event end date must not be before its start date')
  const isTimed = Boolean(input.startTime && input.endTime)
  if (Boolean(input.startTime) !== Boolean(input.endTime)) throw new Error('Provide both event times or neither')
  if (isTimed && localDateTimeKey(input.endDate, input.endTime!) <= localDateTimeKey(input.startDate, input.startTime!)) throw new Error('Event end must be after its start')
  return {
    ...input,
    title,
    category,
    description: input.description?.trim() || undefined,
    people: input.people?.trim() || undefined,
    location: input.location?.trim() || undefined,
    startTime: isTimed ? input.startTime : undefined,
    endTime: isTimed ? input.endTime : undefined,
  }
}

export function EventProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<PlannerEvent[]>(loadEvents)

  useEffect(() => { saveEvents(events) }, [events])

  const createEvent = useCallback((input: PlannerEventInput) => {
    const cleaned = cleanEventInput(input)
    const now = new Date().toISOString()
    const event: PlannerEvent = { ...cleaned, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
    setEvents((current) => [...current, event])
    return event
  }, [])

  const updateEvent = useCallback((id: string, input: PlannerEventInput) => {
    const cleaned = cleanEventInput(input)
    setEvents((current) => current.map((event) => event.id === id ? { ...event, ...cleaned, updatedAt: new Date().toISOString() } : event))
  }, [])

  const deleteEvent = useCallback((id: string) => {
    setEvents((current) => current.filter((event) => event.id !== id))
  }, [])

  const value = useMemo(() => ({ events, createEvent, updateEvent, deleteEvent }), [events, createEvent, updateEvent, deleteEvent])
  return <EventContext.Provider value={value}>{children}</EventContext.Provider>
}

export function useEvents(): EventContextValue {
  const context = useContext(EventContext)
  if (!context) throw new Error('useEvents must be used within EventProvider')
  return context
}

import type { PlannerEvent } from '../types/event'

export const EVENT_STORAGE_KEY = 'personalflow.events.v1'

function isPlannerEvent(value: unknown): value is PlannerEvent {
  if (!value || typeof value !== 'object') return false
  const event = value as Partial<PlannerEvent>
  return (
    typeof event.id === 'string' &&
    typeof event.title === 'string' &&
    typeof event.startDate === 'string' &&
    (event.startTime === undefined || typeof event.startTime === 'string') &&
    typeof event.endDate === 'string' &&
    (event.endTime === undefined || typeof event.endTime === 'string') &&
    typeof event.category === 'string'
  )
}

export function loadEvents(): PlannerEvent[] {
  try {
    const raw = localStorage.getItem(EVENT_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isPlannerEvent) : []
  } catch {
    return []
  }
}

export function saveEvents(events: PlannerEvent[]): void {
  localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(events))
}

import type { Task } from '../types/task'

export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayKey(): string {
  return toDateKey(new Date())
}

export function tomorrowKey(): string {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return toDateKey(tomorrow)
}

export function parseLocalDate(key: string): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function formatLongDate(key: string): string {
  return new Intl.DateTimeFormat('en', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseLocalDate(key))
}

export function formatShortDate(key: string): string {
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(parseLocalDate(key))
}

export function formatTime(time?: string): string {
  if (!time) return 'Any time'
  const [hour, minute] = time.split(':').map(Number)
  const date = new Date(2000, 0, 1, hour, minute)
  return new Intl.DateTimeFormat('en', { hour: 'numeric', minute: '2-digit' }).format(date)
}

export function dateKeysBetween(startDate: string, endDate: string): string[] {
  if (!startDate || !endDate || endDate < startDate) return []
  const dates: string[] = []
  const cursor = parseLocalDate(startDate)
  const end = parseLocalDate(endDate)
  while (cursor <= end) {
    dates.push(toDateKey(cursor))
    cursor.setDate(cursor.getDate() + 1)
  }
  return dates
}

export function localDateTimeKey(date: string, time: string): string {
  return `${date}T${time}`
}

export function sortTasks(tasks: Task[]): Task[] {
  const priorityRank = { High: 0, Medium: 1, Low: 2 }
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    const dateCompare = a.dueDate.localeCompare(b.dueDate)
    if (dateCompare) return dateCompare
    const timeCompare = (a.dueTime || '99:99').localeCompare(b.dueTime || '99:99')
    if (timeCompare) return timeCompare
    return priorityRank[a.priority] - priorityRank[b.priority]
  })
}

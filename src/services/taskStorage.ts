import type { Task } from '../types/task'

export const TASK_STORAGE_KEY = 'personalflow.tasks.v1'

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false
  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.dueDate === 'string' &&
    typeof task.completed === 'boolean'
  )
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASK_STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isTask) : []
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks))
}

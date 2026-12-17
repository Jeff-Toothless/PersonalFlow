export const TASK_PRIORITIES = ['High', 'Medium', 'Low'] as const
export const TASK_CATEGORIES = ['Academic', 'Personal', 'Administrative', 'Other'] as const

export type TaskPriority = (typeof TASK_PRIORITIES)[number]
export type TaskCategory = string

export interface TaskSourceMetadata {
  kind: 'email-analysis'
  sourceId: string
  actionId: string
  sourceReference?: string
}

export interface Task {
  id: string
  title: string
  description?: string
  dueDate: string
  dueTime?: string
  priority: TaskPriority
  estimatedMinutes?: number
  category: TaskCategory
  people?: string
  location?: string
  source?: TaskSourceMetadata
  completed: boolean
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export type TaskInput = Pick<Task, 'title' | 'description' | 'dueDate' | 'dueTime' | 'priority' | 'estimatedMinutes' | 'category' | 'people' | 'location' | 'source'>

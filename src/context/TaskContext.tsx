import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { loadTasks, saveTasks } from '../services/taskStorage'
import type { Task, TaskInput } from '../types/task'

interface TaskContextValue {
  tasks: Task[]
  createTask: (input: TaskInput) => Task
  updateTask: (id: string, input: TaskInput) => void
  deleteTask: (id: string) => void
  toggleTask: (id: string) => void
}

const TaskContext = createContext<TaskContextValue | null>(null)

function cleanTaskInput(input: TaskInput): TaskInput {
  const title = input.title.trim()
  if (!title) throw new Error('Task title is required')
  return {
    ...input,
    title,
    category: input.category.trim(),
    description: input.description?.trim() || undefined,
    people: input.people?.trim() || undefined,
    location: input.location?.trim() || undefined,
  }
}

export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  const createTask = useCallback((input: TaskInput) => {
    const cleaned = cleanTaskInput(input)
    const now = new Date().toISOString()
    const task: Task = {
      ...cleaned,
      id: crypto.randomUUID(),
      completed: false,
      createdAt: now,
      updatedAt: now,
    }
    setTasks((current) => [...current, task])
    return task
  }, [])

  const updateTask = useCallback((id: string, input: TaskInput) => {
    const cleaned = cleanTaskInput(input)
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, ...cleaned, updatedAt: new Date().toISOString() } : task,
      ),
    )
  }, [])

  const deleteTask = useCallback((id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id))
  }, [])

  const toggleTask = useCallback((id: string) => {
    const now = new Date().toISOString()
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: task.completed ? undefined : now,
              updatedAt: now,
            }
          : task,
      ),
    )
  }, [])

  const value = useMemo(
    () => ({ tasks, createTask, updateTask, deleteTask, toggleTask }),
    [tasks, createTask, updateTask, deleteTask, toggleTask],
  )

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>
}

export function useTasks(): TaskContextValue {
  const context = useContext(TaskContext)
  if (!context) throw new Error('useTasks must be used within TaskProvider')
  return context
}

import { beforeEach, describe, expect, it } from 'vitest'
import { loadTasks, saveTasks, TASK_STORAGE_KEY } from './taskStorage'
import type { Task } from '../types/task'

const task: Task = { id: '1', title: 'Read chapter', dueDate: '2026-12-10', priority: 'Medium', estimatedMinutes: 30, category: 'Academic', completed: false, createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z' }

describe('task storage', () => {
  beforeEach(() => localStorage.clear())
  it('saves and restores tasks', () => { saveTasks([task]); expect(loadTasks()).toEqual([task]) })
  it('keeps older tasks that do not have new optional fields', () => {
    const legacyTask = { ...task }
    delete legacyTask.estimatedMinutes
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify([legacyTask]))
    expect(loadTasks()).toEqual([legacyTask])
  })
  it('returns an empty list for invalid JSON', () => { localStorage.setItem(TASK_STORAGE_KEY, '{bad'); expect(loadTasks()).toEqual([]) })
  it('ignores invalid records', () => { localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify([task, { title: 'incomplete' }])); expect(loadTasks()).toEqual([task]) })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { EVENT_STORAGE_KEY } from '../services/eventStorage'
import { TASK_STORAGE_KEY } from '../services/taskStorage'

const timestamps = { createdAt: '2026-12-15T00:00:00.000Z', updatedAt: '2026-12-15T00:00:00.000Z' }

function seedTask(overrides = {}) {
  localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify([{
    id: 'task-1', title: 'Original task', dueDate: '2026-12-16', dueTime: '14:30', priority: 'Medium', category: 'Academic', completed: false, ...timestamps, ...overrides,
  }]))
}

function seedEvent(overrides = {}) {
  localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify([{
    id: 'event-1', title: 'Original event', startDate: '2026-12-16', startTime: '09:15', endDate: '2026-12-16', endTime: '10:45', category: 'Personal', ...timestamps, ...overrides,
  }]))
}

async function openEvents(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Events' }))
}

describe('reliable task form editing', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/tasks')
    vi.restoreAllMocks()
  })

  it('dismisses an untouched new form without a warning', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('removes dirty state after a value is changed back', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Temporary')
    await user.clear(screen.getByLabelText('Task title'))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps every draft value when Keep Editing is chosen', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Protected draft')
    await user.type(screen.getByLabelText(/Description/), 'Line one\nLine two')
    await user.click(screen.getByRole('checkbox', { name: 'Set a specific deadline time' }))
    fireEvent.change(screen.getByLabelText('Deadline time'), { target: { value: '11:25' } })
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.getByRole('alertdialog')).toHaveAccessibleName('Unsaved Changes')
    await user.click(screen.getByRole('button', { name: 'Keep Editing' }))
    expect(screen.getByLabelText('Task title')).toHaveValue('Protected draft')
    expect(screen.getByLabelText(/Description/)).toHaveValue('Line one\nLine two')
    expect(screen.getByLabelText('Deadline time')).toHaveValue('11:25')
  })

  it('discards an edited draft without changing the saved task', async () => {
    seedTask()
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Edit Original task' }))
    await user.clear(screen.getByLabelText('Task title'))
    await user.type(screen.getByLabelText('Task title'), 'Unsaved replacement')
    fireEvent.keyDown(document, { key: 'Escape' })
    await user.click(screen.getByRole('button', { name: 'Discard Changes' }))

    expect(screen.getByText('Original task')).toBeInTheDocument()
    expect(screen.queryByText('Unsaved replacement')).not.toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')[0].title).toBe('Original task')
  })

  it('keeps an invalid draft dirty and does not save it', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Invalid but protected')
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '' } })
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please choose a due date.')
    expect(JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Keep Editing' }))
    expect(screen.getByLabelText('Task title')).toHaveValue('Invalid but protected')
  })

  it('uses a complete default time and loads existing time without changing its minutes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Default time task')
    await user.click(screen.getByRole('checkbox', { name: 'Set a specific deadline time' }))
    expect(screen.getByLabelText('Deadline time')).toHaveValue('09:00')
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    await waitFor(() => expect(JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')[0].dueTime).toBe('09:00'))

    localStorage.clear()
  })

  it('loads an existing saved time and preserves minutes when the hour changes', async () => {
    seedTask()
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Edit Original task' }))
    expect(screen.getByRole('checkbox', { name: 'Set a specific deadline time' })).toBeChecked()
    expect(screen.getByLabelText('Deadline time')).toHaveValue('14:30')
    fireEvent.change(screen.getByLabelText('Deadline time'), { target: { value: '15:30' } })
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')[0].dueTime).toBe('15:30'))
  })
})

describe('reliable event form editing', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/tasks')
    vi.restoreAllMocks()
  })

  it('dismisses an untouched event form through its backdrop without warning', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openEvents(user)
    await user.click(screen.getByRole('button', { name: 'New event' }))
    const backdrop = screen.getByRole('dialog').parentElement
    expect(backdrop).not.toBeNull()
    fireEvent.mouseDown(backdrop!)
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('creates single-day and multi-day date-only events without invented times', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openEvents(user)
    await user.click(screen.getByRole('button', { name: 'New event' }))
    await user.type(screen.getByLabelText('Event title'), 'Date-only retreat')
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-16' } })
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-15' } })
    await user.click(screen.getByRole('button', { name: 'Create event' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Event end date must not be before its start date.')
    expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')).toEqual([])
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2026-12-18' } })
    await user.click(screen.getByRole('button', { name: 'Create event' }))

    const stored = JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')[0]
    expect(stored).toMatchObject({ startDate: '2026-12-16', endDate: '2026-12-18' })
    expect(stored).not.toHaveProperty('startTime')
    expect(stored).not.toHaveProperty('endTime')
    expect(screen.getByText(/No specific time/)).toBeInTheDocument()
  })

  it('initializes complete event times and validates the timed interval', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openEvents(user)
    await user.click(screen.getByRole('button', { name: 'New event' }))
    await user.type(screen.getByLabelText('Event title'), 'Timed meeting')
    await user.click(screen.getByRole('checkbox', { name: 'Set specific start and end times' }))
    expect(screen.getByLabelText('Start time')).toHaveValue('09:00')
    expect(screen.getByLabelText('End time')).toHaveValue('10:00')
    fireEvent.change(screen.getByLabelText('End time'), { target: { value: '08:30' } })
    await user.click(screen.getByRole('button', { name: 'Create event' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Event end must be after its start.')
    expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
  })

  it('keeps or discards an edited event draft consistently', async () => {
    seedEvent()
    const user = userEvent.setup()
    render(<App />)
    await openEvents(user)
    await user.click(screen.getByRole('button', { name: 'Edit Original event' }))
    await user.clear(screen.getByLabelText('Event title'))
    await user.type(screen.getByLabelText('Event title'), 'Protected event draft')
    await user.click(screen.getByRole('button', { name: 'Close event form' }))
    await user.click(screen.getByRole('button', { name: 'Keep Editing' }))
    expect(screen.getByLabelText('Event title')).toHaveValue('Protected event draft')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.click(screen.getByRole('button', { name: 'Discard Changes' }))
    expect(screen.getByText('Original event')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')[0].title).toBe('Original event')
  })

  it('protects dirty drafts during internal navigation', async () => {
    const user = userEvent.setup()
    render(<App />)
    await openEvents(user)
    await user.click(screen.getByRole('button', { name: 'New event' }))
    await user.type(screen.getByLabelText('Event title'), 'Navigate later')
    fireEvent.click(screen.getAllByRole('link', { name: 'Calendar' })[0])
    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(window.location.pathname).toBe('/tasks')
    await user.click(screen.getByRole('button', { name: 'Discard Changes' }))
    await waitFor(() => expect(window.location.pathname).toBe('/calendar'))
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { TASK_STORAGE_KEY } from '../services/taskStorage'

describe('task workflow', () => {
  beforeEach(() => { localStorage.clear(); window.history.pushState({}, '', '/tasks') })

  it('rejects an empty title and creates a valid task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.clear(screen.getByLabelText('Task title'))
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a task title.')
    await user.type(screen.getByLabelText('Task title'), 'Finish algorithms worksheet')
    await user.click(screen.getByRole('checkbox', { name: 'Set a specific deadline time' }))
    fireEvent.change(screen.getByLabelText('Deadline time'), { target: { value: '14:30' } })
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    expect(await screen.findByText('Finish algorithms worksheet')).toBeInTheDocument()
    expect(screen.getByText(/2:30 PM/)).toBeInTheDocument()
    await waitFor(() => expect(localStorage.getItem(TASK_STORAGE_KEY)).toContain('Finish algorithms worksheet'))
    await user.click(screen.getAllByRole('link', { name: 'Calendar' })[0])
    expect(await screen.findByText('Finish algorithms worksheet')).toBeInTheDocument()
  })

  it('completes, reopens, edits, and deletes a task', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Draft report')
    await user.click(screen.getByRole('button', { name: 'Create task' }))
    await user.click(screen.getByRole('button', { name: 'Complete Draft report' }))
    expect(screen.getByRole('button', { name: 'Reopen Draft report' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Reopen Draft report' }))
    await user.click(screen.getByRole('button', { name: 'Edit Draft report' }))
    await user.clear(screen.getByLabelText('Task title'))
    await user.type(screen.getByLabelText('Task title'), 'Submit report')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(screen.getByText('Submit report')).toBeInTheDocument()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Delete Submit report' }))
    expect(screen.queryByText('Submit report')).not.toBeInTheDocument()
  })

  it('submits the native deadline time and persists optional details without inventing a duration', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.type(screen.getByLabelText('Task title'), 'Prepare design review')
    await user.type(screen.getByLabelText(/Description/), 'Review the flow\n#project')
    await user.clear(screen.getByLabelText('Category'))
    await user.type(screen.getByLabelText('Category'), 'Deep Work')
    await user.type(screen.getByLabelText(/People/), 'Project team')
    await user.type(screen.getByLabelText(/Location/), 'COM3')
    await user.click(screen.getByRole('checkbox', { name: 'Set a specific deadline time' }))
    fireEvent.change(screen.getByLabelText(/Deadline time/), { target: { value: '16:45' } })
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Prepare design review')).toBeInTheDocument()
    expect(screen.getByText(/4:45 PM/)).toBeInTheDocument()
    expect(screen.getByText('N/A')).toBeInTheDocument()
    expect(screen.getByText(/#project/)).toBeInTheDocument()
    const stored = JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]')
    expect(stored[0]).toMatchObject({ dueTime: '16:45', category: 'Deep Work', description: 'Review the flow\n#project', people: 'Project team', location: 'COM3' })
    expect(stored[0]).not.toHaveProperty('estimatedMinutes')
  })
})

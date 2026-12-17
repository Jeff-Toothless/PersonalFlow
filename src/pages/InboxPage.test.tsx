import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import { EMAIL_STORAGE_KEY } from '../services/emailStorage'
import { TASK_STORAGE_KEY } from '../services/taskStorage'
import type { Task } from '../types/task'

function storedTasks(): Task[] {
  return JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || '[]') as Task[]
}

async function importSyntheticSample(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Load synthetic sample' }))
  await user.click(screen.getByRole('button', { name: 'Import analysis' }))
  await screen.findByRole('heading', { name: 'CS2040 project checkpoint and consultation details' })
}

describe('email intelligence inbox', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/inbox')
  })

  it('rejects invalid JSON safely without creating tasks', async () => {
    const user = userEvent.setup()
    render(<App />)
    fireEvent.change(screen.getByLabelText('Email analysis JSON'), { target: { value: '{invalid' } })
    await user.click(screen.getByRole('button', { name: 'Import analysis' }))
    expect(screen.getByRole('alert')).toHaveTextContent('not valid JSON')
    expect(storedTasks()).toHaveLength(0)
    expect(screen.getByText('No email analyses imported')).toBeInTheDocument()
  })

  it('imports, displays, and persists structured information without creating tasks', async () => {
    const user = userEvent.setup()
    const view = render(<App />)
    await importSyntheticSample(user)
    expect(screen.getByText('Submit one PDF containing the current design and a short progress reflection.')).toBeInTheDocument()
    expect(screen.getByText('Project checkpoint deadline')).toBeInTheDocument()
    expect(storedTasks()).toHaveLength(0)
    await waitFor(() => expect(localStorage.getItem(EMAIL_STORAGE_KEY)).toContain('synthetic-cs2040-project-brief-001'))

    view.unmount()
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'CS2040 project checkpoint and consultation details' })).toBeInTheDocument()
    expect(screen.getByText('Submit one PDF containing the current design and a short progress reflection.')).toBeInTheDocument()
  })

  it('creates only a confirmed selected action with source traceability and blocks duplicates after refresh', async () => {
    const user = userEvent.setup()
    const view = render(<App />)
    await importSyntheticSample(user)
    const firstAction = 'Prepare the CS2040 project checkpoint PDF'
    await user.click(screen.getByRole('checkbox', { name: `Select action: ${firstAction}` }))
    await user.type(screen.getByLabelText(/Estimated minutes/), '45')
    await user.type(screen.getByLabelText('Category'), 'Academic')
    await user.click(screen.getByRole('button', { name: 'Confirm and create selected tasks' }))

    await waitFor(() => expect(storedTasks()).toHaveLength(1))
    expect(storedTasks()[0]).toMatchObject({
      title: firstAction,
      dueDate: '2026-12-18',
      priority: 'High',
      category: 'Academic',
      source: { kind: 'email-analysis', sourceId: 'synthetic-cs2040-project-brief-001', actionId: 'prepare-checkpoint', sourceReference: 'synthetic://personalflow/day-3/sample-email' },
    })
    expect(storedTasks().some((task) => task.title.includes('consultation'))).toBe(false)

    view.unmount()
    render(<App />)
    const accepted = await screen.findByRole('checkbox', { name: `Select action: ${firstAction}` })
    expect(accepted).toBeChecked()
    expect(accepted).toBeDisabled()
    expect(storedTasks()).toHaveLength(1)
  })

  it('requires a user-provided date when an action has no deadline', async () => {
    const user = userEvent.setup()
    render(<App />)
    await importSyntheticSample(user)
    const secondAction = 'Decide whether to book a project consultation'
    await user.click(screen.getByRole('checkbox', { name: `Select action: ${secondAction}` }))
    await user.type(screen.getByLabelText(/Estimated minutes/), '15')
    await user.type(screen.getByLabelText('Category'), 'Academic')
    await user.click(screen.getByRole('button', { name: 'Confirm and create selected tasks' }))
    expect(screen.getByText('Complete all required task fields. No tasks were created.')).toBeInTheDocument()
    expect(storedTasks()).toHaveLength(0)

    await user.type(screen.getByLabelText('Due date'), '2026-12-20')
    await user.click(screen.getByRole('button', { name: 'Confirm and create selected tasks' }))
    await waitFor(() => expect(storedTasks()).toHaveLength(1))
    expect(storedTasks()[0]).toMatchObject({ title: secondAction, dueDate: '2026-12-20' })
  })
})

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { EVENT_STORAGE_KEY } from '../services/eventStorage'

function setInput(label: RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('planner events', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/tasks')
    vi.restoreAllMocks()
  })

  it('validates event times and persists a custom multi-day event', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Events' }))
    await user.click(screen.getByRole('button', { name: 'New event' }))
    await user.type(screen.getByLabelText('Event title'), 'Design sprint')
    setInput(/start date/i, '2026-12-14')
    await user.click(screen.getByRole('checkbox', { name: 'Set specific start and end times' }))
    setInput(/^start time$/i, '16:00')
    setInput(/end date/i, '2026-12-14')
    setInput(/^end time$/i, '15:00')
    await user.click(screen.getByRole('button', { name: 'Create event' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Event end must be after its start.')
    expect(localStorage.getItem(EVENT_STORAGE_KEY)).toBe('[]')

    setInput(/end date/i, '2026-12-16')
    setInput(/^end time$/i, '17:00')
    await user.type(screen.getByLabelText(/Description/), 'Plan the release\n#launch')
    await user.clear(screen.getByLabelText('Category'))
    await user.type(screen.getByLabelText('Category'), 'Team Ritual')
    await user.type(screen.getByLabelText(/People/), 'Product group')
    await user.type(screen.getByLabelText(/Location/), 'Studio A')
    await user.click(screen.getByRole('button', { name: 'Create event' }))

    expect(await screen.findByText('Design sprint')).toBeInTheDocument()
    expect(screen.getByText(/#launch/)).toBeInTheDocument()
    await waitFor(() => expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')).toHaveLength(1))
    expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')[0]).toMatchObject({
      startDate: '2026-12-14', endDate: '2026-12-16', category: 'Team Ritual',
      description: 'Plan the release\n#launch', people: 'Product group', location: 'Studio A',
    })
  })

  it('edits, deletes, and shows a multi-day event on each calendar date', async () => {
    localStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify([{
      id: 'event-1', title: 'Conference', startDate: '2026-12-14', startTime: '09:00', endDate: '2026-12-16', endTime: '17:00',
      category: 'Academic', createdAt: '2026-12-10T00:00:00.000Z', updatedAt: '2026-12-10T00:00:00.000Z',
    }]))
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Events' }))
    await user.click(screen.getByRole('button', { name: 'Edit Conference' }))
    await user.clear(screen.getByLabelText('Event title'))
    await user.type(screen.getByLabelText('Event title'), 'Updated conference')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByText('Updated conference')).toBeInTheDocument()

    await user.click(screen.getAllByRole('link', { name: 'Calendar' })[0])
    expect(await screen.findAllByText('Updated conference')).toHaveLength(3)
    expect(screen.getByTestId('calendar-agenda')).toHaveClass('xl:overflow-y-auto')
    expect(screen.getByTestId('calendar-agenda').className).toContain('xl:max-h-')

    await user.click(screen.getAllByRole('link', { name: 'Planner' })[0])
    await user.click(screen.getByRole('button', { name: 'Events' }))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Delete Updated conference' }))
    expect(screen.queryByText('Updated conference')).not.toBeInTheDocument()
    await waitFor(() => expect(JSON.parse(localStorage.getItem(EVENT_STORAGE_KEY) || '[]')).toEqual([]))
  })
})

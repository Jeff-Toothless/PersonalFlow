import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { addLocalDays } from '../config/reviewSchedule'
import { STUDY_STORAGE_KEY } from '../services/studyStorage'
import type { StudyData } from '../types/study'
import { todayKey } from '../utils/date'

function storedStudyData(): StudyData {
  return JSON.parse(localStorage.getItem(STUDY_STORAGE_KEY) || '{}') as StudyData
}

describe('study workflow', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/study')
    vi.restoreAllMocks()
  })

  it('creates and persists a multiline learning record with four unique reviews', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Log learning' }))
    await user.type(screen.getByLabelText('Course'), 'CS2040 Data Structures')
    await user.type(screen.getByLabelText('Topic'), 'AVL tree rotations')
    await user.selectOptions(screen.getByLabelText('Confidence'), 'low')
    await user.type(screen.getByLabelText('Notes'), 'Left and right rotations\nNeed more deletion practice')
    await user.click(screen.getByRole('button', { name: 'Create record' }))

    expect(await screen.findByText('4 review sessions')).toBeInTheDocument()
    expect(screen.getAllByText('AVL tree rotations')).toHaveLength(4)
    await waitFor(() => expect(storedStudyData().learningRecords).toHaveLength(1))
    const saved = storedStudyData()
    expect(saved.learningRecords[0].notes).toBe('Left and right rotations\nNeed more deletion practice')
    expect(saved.reviewSessions).toHaveLength(4)
    expect(new Set(saved.reviewSessions.map((session) => `${session.learningRecordId}-${session.sequence}`)).size).toBe(4)
  })

  it('completes a review and preserves it when the learning record changes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Log learning' }))
    await user.type(screen.getByLabelText('Course'), 'CS2100')
    await user.type(screen.getByLabelText('Topic'), 'Boolean algebra')
    await user.selectOptions(screen.getByLabelText('Confidence'), 'low')
    await user.click(screen.getByRole('button', { name: 'Create record' }))
    await user.click(screen.getByRole('button', { name: 'Complete review 1 for Boolean algebra' }))

    await user.click(screen.getByRole('button', { name: 'Learning log' }))
    await user.click(screen.getByRole('button', { name: 'Edit Boolean algebra' }))
    await user.clear(screen.getByLabelText('Topic'))
    await user.type(screen.getByLabelText('Topic'), 'Digital logic')
    await user.selectOptions(screen.getByLabelText('Confidence'), 'high')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(storedStudyData().learningRecords[0].topic).toBe('Digital logic'))
    const saved = storedStudyData()
    const completed = saved.reviewSessions.find((session) => session.sequence === 1)
    expect(completed?.status).toBe('completed')
    expect(completed?.topic).toBe('Boolean algebra')
    expect(saved.reviewSessions).toHaveLength(4)
    expect(saved.reviewSessions.filter((session) => session.status === 'pending').map((session) => session.reviewDate)).toEqual([
      addLocalDays(todayKey(), 7),
      addLocalDays(todayKey(), 14),
      addLocalDays(todayKey(), 30),
    ])
  })

  it('deletes a learning record and its associated review sessions after confirmation', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Log learning' }))
    await user.type(screen.getByLabelText('Course'), 'MA1521')
    await user.type(screen.getByLabelText('Topic'), 'Limits')
    await user.click(screen.getByRole('button', { name: 'Create record' }))
    await user.click(screen.getByRole('button', { name: 'Learning log' }))
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    await user.click(screen.getByRole('button', { name: 'Delete Limits' }))

    await waitFor(() => expect(storedStudyData().learningRecords).toHaveLength(0))
    expect(storedStudyData().reviewSessions).toHaveLength(0)
    expect(screen.getByText('Your learning log is empty')).toBeInTheDocument()
  })

  it('reopens a completed review and clears its completion timestamp', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Log learning' }))
    await user.type(screen.getByLabelText('Course'), 'CS1231S')
    await user.type(screen.getByLabelText('Topic'), 'Proof techniques')
    await user.click(screen.getByRole('button', { name: 'Create record' }))
    await user.click(screen.getByRole('button', { name: 'Complete review 1 for Proof techniques' }))
    expect(storedStudyData().reviewSessions.find((session) => session.sequence === 1)).toMatchObject({ status: 'completed' })

    await user.click(screen.getByRole('button', { name: 'Reopen review 1 for Proof techniques' }))
    await waitFor(() => expect(storedStudyData().reviewSessions.find((session) => session.sequence === 1)?.status).toBe('pending'))
    expect(storedStudyData().reviewSessions.find((session) => session.sequence === 1)?.completedAt).toBeUndefined()
  })
})

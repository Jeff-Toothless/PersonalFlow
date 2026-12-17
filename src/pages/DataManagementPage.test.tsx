import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'

describe('data management page', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/data')
    Object.defineProperty(URL, 'createObjectURL', { value: vi.fn(() => 'blob:personalflow-backup'), configurable: true })
    Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), configurable: true })
  })

  it('downloads an empty, valid backup without changing application data', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Data management' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Download JSON backup' }))
    expect(click).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('Exporting did not change')
    expect(localStorage.getItem('personalflow.tasks.v1')).toBe('[]')
    expect(localStorage.getItem('personalflow.events.v1')).toBe('[]')
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { SAMPLE_TRIP } from './data/sampleTrip'
import { STORAGE_KEY } from './lib/storage'

describe('TT10 sample app', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('shows the fictional sample trip', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Harborlight' })).toBeTruthy()
    expect(screen.getByText('Lisbon & Sintra')).toBeTruthy()
    expect(SAMPLE_TRIP.startDate).toBe('2027-06-12')
    expect(SAMPLE_TRIP.endDate).toBe('2027-06-15')
    expect(screen.queryByText(/2026-09-/)).toBeNull()
    expect(screen.queryByText(/2026-10-/)).toBeNull()
  })

  it('checks off a preparation item on this device', async () => {
    const user = userEvent.setup()
    render(<App />)
    const box = screen.getByRole('checkbox', { name: /contactless transit/i })
    await user.click(box)
    expect((box as HTMLInputElement).checked).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).toContain('c2')
  })

  it('adds a stop to the selected day', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Belém and the river/i }))
    expect(screen.getByRole('heading', { name: 'Belém Tower' })).toBeTruthy()
    await user.type(screen.getByLabelText('Name'), 'River lookout')
    await user.click(screen.getByRole('button', { name: 'Add to this day' }))
    expect(screen.getByRole('heading', { name: 'River lookout' })).toBeTruthy()
  })

  it('filters phrases', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: 'Phrases' })[0])
    await user.type(screen.getByLabelText('Search'), 'station')
    expect(screen.getByText('Onde fica a estação?')).toBeTruthy()
    expect(screen.queryByText('Bom dia')).toBeNull()
  })
})

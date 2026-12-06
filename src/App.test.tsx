import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { emptyState } from './lib/storage'

vi.mock('./lib/album', () => ({
  listPhotos: vi.fn(async () => []),
  savePhotoFiles: vi.fn(async () => ({ added: 0, skipped: 0 })),
  deletePhoto: vi.fn(async () => {}),
  updatePhoto: vi.fn(async () => {}),
  readPhotoImage: vi.fn(async () => null),
}))

describe('TT10 empty trip', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('does not ship an itinerary', () => {
    expect(emptyState().trip).toBeNull()
    expect(emptyState().stops).toEqual([])
    expect(emptyState().phrases).toEqual([])
  })

  it('asks the user to create a trip', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Start a trip' })).toBeTruthy()
    expect(screen.queryByText(/Harborlight/)).toBeNull()
  })

  it('creates a trip and a stop the user types', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Trip name'), 'Weekend walk')
    await user.type(screen.getByLabelText('Start'), '2028-04-02')
    await user.type(screen.getByLabelText('End'), '2028-04-03')
    await user.click(screen.getByRole('button', { name: 'Create trip' }))
    expect(screen.getByRole('heading', { name: 'Weekend walk' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: /Day 1/ }))
    await user.type(screen.getByLabelText('Name'), 'First stop')
    await user.click(screen.getByRole('button', { name: 'Add to this day' }))
    expect(screen.getByRole('heading', { name: 'First stop' })).toBeTruthy()
  })

  it('adds a phrase the user types', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.type(screen.getByLabelText('Trip name'), 'Weekend walk')
    await user.type(screen.getByLabelText('Start'), '2028-04-02')
    await user.type(screen.getByLabelText('End'), '2028-04-02')
    await user.click(screen.getByRole('button', { name: 'Create trip' }))
    await user.click(screen.getAllByRole('button', { name: 'Phrases' })[0])
    await user.type(screen.getByLabelText('Phrase'), 'Hello there')
    await user.type(screen.getByLabelText('Meaning'), 'A greeting')
    await user.click(screen.getByRole('button', { name: 'Add phrase' }))
    expect(screen.getByText('Hello there')).toBeTruthy()
    await user.type(screen.getByLabelText('Search'), 'greeting')
    expect(screen.getByText('Hello there')).toBeTruthy()
  })

  it('opens an empty photo album', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: 'Photos' })[0])
    expect(await screen.findByText('The album is empty.')).toBeTruthy()
    expect(screen.getByLabelText('Add photos')).toBeTruthy()
  })
})

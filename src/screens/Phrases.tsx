import { useMemo, useState } from 'react'
import { PHRASE_CATEGORIES, PHRASES } from '../data/sampleTrip'
import type { Phrase } from '../types'

export function Phrases() {
  const [category, setCategory] = useState<(typeof PHRASE_CATEGORIES)[number]['id']>('all')
  const [query, setQuery] = useState('')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const phrases = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return PHRASES.filter((phrase) => {
      const inCategory = category === 'all' || phrase.category === category
      if (!inCategory) return false
      if (!needle) return true
      return [phrase.pt, phrase.said, phrase.en, phrase.ko].some((value) => value.toLowerCase().includes(needle))
    })
  }, [category, query])

  async function copy(phrase: Phrase) {
    try {
      await navigator.clipboard.writeText(phrase.pt)
    } catch {
      const area = document.createElement('textarea')
      area.value = phrase.pt
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopiedId(phrase.id)
    window.setTimeout(() => setCopiedId((current) => (current === phrase.id ? null : current)), 1500)
  }

  function speak(phrase: Phrase) {
    if (!('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(phrase.pt)
    utterance.lang = 'pt-PT'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="font-serif text-3xl">Phrase helper</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Portuguese for the sample trip, with an English meaning and a Korean gloss.</p>
      <label className="mt-4 block text-sm font-semibold">
        Search
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="station, water, hello"
          className="mt-1 min-h-11 w-full rounded-xl border border-line bg-card px-3 font-normal"
        />
      </label>
      <div className="mt-3 flex gap-2 overflow-x-auto" role="tablist" aria-label="Phrase categories">
        {PHRASE_CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={category === item.id}
            onClick={() => setCategory(item.id)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${category === item.id ? 'bg-ink text-paper' : 'bg-card'}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {phrases.length === 0 ? (
        <p className="mt-6 text-sm" role="status">No phrases match that search.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {phrases.map((phrase) => (
            <li key={phrase.id} className="rounded-2xl border border-line bg-card p-4 shadow-card">
              <p className="font-serif text-3xl" lang="pt">{phrase.pt}</p>
              <p className="mt-1 text-sm text-muted">{phrase.said}</p>
              <p className="mt-2 text-sm">{phrase.en}</p>
              <p className="text-sm text-muted" lang="ko">{phrase.ko}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => copy(phrase)}>
                  {copiedId === phrase.id ? 'Copied' : 'Copy'}
                </button>
                <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => speak(phrase)}>
                  Speak
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

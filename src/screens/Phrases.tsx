import { useMemo, useState, type FormEvent } from 'react'
import { useTripState } from '../state/TripState'

export function Phrases() {
  const { state, addPhrase, removePhrase } = useTripState()
  const [query, setQuery] = useState('')
  const [text, setText] = useState('')
  const [meaning, setMeaning] = useState('')
  const [lang, setLang] = useState('en')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const phrases = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return state.phrases
    return state.phrases.filter((phrase) => [phrase.text, phrase.meaning, phrase.lang].some((value) => value.toLowerCase().includes(needle)))
  }, [query, state.phrases])

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    addPhrase({ text, meaning, lang })
    setText('')
    setMeaning('')
  }

  async function copy(id: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      const area = document.createElement('textarea')
      area.value = value
      document.body.appendChild(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopiedId(id)
    window.setTimeout(() => setCopiedId((current) => (current === id ? null : current)), 1500)
  }

  function speak(value: string, language: string) {
    if (!('speechSynthesis' in window)) return
    const utterance = new SpeechSynthesisUtterance(value)
    utterance.lang = language || 'en'
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="font-serif text-3xl">Phrase helper</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Add the lines you want to say. The list starts empty.</p>
      <form onSubmit={submit} className="mt-4 grid gap-3 rounded-2xl border border-line bg-card p-4">
        <label className="grid gap-1 text-sm font-semibold">
          Phrase
          <input value={text} onChange={(event) => setText(event.target.value)} maxLength={160} required className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Meaning
          <input value={meaning} onChange={(event) => setMeaning(event.target.value)} maxLength={160} className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Speech language
          <input value={lang} onChange={(event) => setLang(event.target.value)} maxLength={16} placeholder="en" className="min-h-11 rounded-xl border border-line bg-paper px-3 font-normal" />
        </label>
        <button type="submit" className="min-h-11 rounded-xl bg-pine px-4 text-sm font-semibold text-white">Add phrase</button>
      </form>
      <label className="mt-4 block text-sm font-semibold">
        Search
        <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search" placeholder="Search your phrases" className="mt-1 min-h-11 w-full rounded-xl border border-line bg-card px-3 font-normal" />
      </label>
      {phrases.length === 0 ? (
        <p className="mt-6 text-sm" role="status">No phrases yet.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {phrases.map((phrase) => (
            <li key={phrase.id} className="rounded-2xl border border-line bg-card p-4 shadow-card">
              <p className="font-serif text-3xl">{phrase.text}</p>
              {phrase.meaning && <p className="mt-2 text-sm">{phrase.meaning}</p>}
              <p className="text-xs text-muted">{phrase.lang}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => copy(phrase.id, phrase.text)}>{copiedId === phrase.id ? 'Copied' : 'Copy'}</button>
                <button type="button" className="min-h-11 rounded-xl bg-paper px-3 text-sm font-semibold" onClick={() => speak(phrase.text, phrase.lang)}>Speak</button>
                <button type="button" className="min-h-11 rounded-xl px-3 text-sm font-semibold text-copper" onClick={() => removePhrase(phrase.id)}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

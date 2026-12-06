import type { ReactNode } from 'react'
import { CalendarDays, Images, Languages, Map, NotebookPen } from 'lucide-react'
import type { TabId } from '../types'

const TABS: Array<{ id: TabId; label: string; icon: typeof NotebookPen }> = [
  { id: 'trip', label: 'Trip', icon: NotebookPen },
  { id: 'plan', label: 'Plan', icon: CalendarDays },
  { id: 'map', label: 'Map', icon: Map },
  { id: 'phrases', label: 'Phrases', icon: Languages },
  { id: 'photos', label: 'Photos', icon: Images },
]

export function Shell({
  tab,
  onTab,
  children,
}: {
  tab: TabId
  onTab: (tab: TabId) => void
  children: ReactNode
}) {
  return (
    <div className="flex h-svh bg-paper text-ink">
      <aside className="hidden w-56 shrink-0 flex-col border-r border-line bg-card px-4 py-6 lg:flex">
        <p className="font-serif text-2xl tracking-tight">TT10</p>
        <p className="mt-1 text-sm text-muted">Travel app</p>
        <nav className="mt-8 grid gap-1" aria-label="Sections">
          {TABS.map((item) => (
            <TabButton key={item.id} item={item} current={tab} onTab={onTab} />
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 lg:hidden">
          <p className="font-serif text-xl">TT10</p>
          <p className="text-sm text-muted">{TABS.find((item) => item.id === tab)?.label}</p>
        </header>
        <main className={tab === 'map' ? 'min-h-0 flex-1 overflow-hidden' : 'min-h-0 flex-1 overflow-auto'}>
          {children}
        </main>
        <nav className="grid grid-cols-5 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Sections">
          {TABS.map((item) => (
            <TabButton key={item.id} item={item} current={tab} onTab={onTab} compact />
          ))}
        </nav>
      </div>
    </div>
  )
}

function TabButton({
  item,
  current,
  onTab,
  compact = false,
}: {
  item: (typeof TABS)[number]
  current: TabId
  onTab: (tab: TabId) => void
  compact?: boolean
}) {
  const Icon = item.icon
  const selected = item.id === current
  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      onClick={() => onTab(item.id)}
      className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${
        compact ? 'flex-col justify-center gap-1 py-2 text-xs' : 'w-full'
      } ${selected ? 'bg-ink text-paper' : 'text-ink hover:bg-paper'}`}
    >
      <Icon size={18} aria-hidden="true" />
      {item.label}
    </button>
  )
}

import { Film, LayoutGrid } from 'lucide-react'
import { useBoardStore } from '../../stores/boardStore'
import { cn } from '../../lib/cn'

const tabs = [
  { id: 'cinematic' as const, label: 'Cinematic View', icon: Film },
  { id: 'board' as const, label: 'Coordination Board', icon: LayoutGrid },
]

export function TabBar() {
  const { activeTab, setActiveTab } = useBoardStore()

  return (
    <div className="flex gap-1 rounded-lg bg-slate-900 p-1">
      {tabs.map((tab) => {
        const Icon = tab.icon
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all',
              isActive
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200',
            )}
          >
            <Icon size={16} />
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}

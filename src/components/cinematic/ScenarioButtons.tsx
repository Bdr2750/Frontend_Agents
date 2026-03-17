import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useBoardStore } from '../../stores/boardStore'

export function ScenarioButtons() {
  const [loading, setLoading] = useState(false)

  const board = useBoardStore((s) => s.board)
  const isPlanBScenario = board?.scenario_id === 'planb_chicago'
  const hasActiveTasks = board?.tasks.some(
    (t) => t.status === 'needed' || t.status === 'in_progress',
  )

  const trigger = async (endpoint: string) => {
    setLoading(true)
    try {
      await fetch(`https://backend-agent-2tob.onrender.com${endpoint}`, { method: 'POST' })
    } catch (e) {
      console.error('Failed to trigger scenario:', e)
    }
    setLoading(false)
  }

  if (!isPlanBScenario || !hasActiveTasks) return null

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => trigger('/api/scenarios/planb/disrupt')}
        disabled={loading}
        className={cn(
          'flex items-center gap-1.5 rounded-xl bg-red-50 border border-red-300 px-3 py-1.5 text-[11px] font-medium text-red-700 transition-all hover:bg-red-100',
          loading && 'opacity-50 cursor-wait',
        )}
      >
        <AlertTriangle size={10} />
        Disrupt
      </button>
    </div>
  )
}

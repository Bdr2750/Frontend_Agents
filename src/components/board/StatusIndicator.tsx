import { cn } from '../../lib/cn'
import type { AgentState } from '../../types/board'

interface StatusIndicatorProps {
  state: AgentState
  size?: 'sm' | 'md'
}

const stateColors: Record<AgentState, string> = {
  idle: 'bg-emerald-500',
  observing: 'bg-emerald-500',
  thinking: 'bg-amber-500',
  acting: 'bg-red-500',
}

export function StatusIndicator({ state, size = 'md' }: StatusIndicatorProps) {
  const isActive = state === 'thinking' || state === 'acting'
  const dotSize = size === 'sm' ? 'h-1.5 w-1.5' : 'h-2 w-2'

  return (
    <div className="relative inline-flex">
      <div className={cn('rounded-full', dotSize, stateColors[state])} />
      {isActive && (
        <div className={cn('absolute inset-0 rounded-full animate-ping opacity-75', stateColors[state])} />
      )}
    </div>
  )
}

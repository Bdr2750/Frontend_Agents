import { motion } from 'framer-motion'
import {
  Brain, List, Scale, Trophy, Zap,
  Plus, Loader2, CheckCircle2, XCircle, AlertTriangle, MessageSquare,
} from 'lucide-react'
import type { BoardEvent, AgentId } from '../../types/board'
import { AGENT_LABELS } from '../../types/board'
import { Badge } from '../shared/Badge'
import { cn } from '../../lib/cn'

interface EventCardProps {
  event: BoardEvent
  index: number
}

const agentIcons: Record<string, typeof Brain> = {
  host: Brain, options: List,
  criteria: Scale, result: Trophy, plan_b: Zap,
}

const agentBorderColors: Record<string, string> = {
  host: 'border-l-indigo-500',
  options: 'border-l-violet-500', criteria: 'border-l-amber-500',
  result: 'border-l-emerald-500', plan_b: 'border-l-red-500',
}

const eventTypeIcons: Record<string, typeof Plus> = {
  task_created: Plus, task_claimed: Loader2, agent_thinking: Brain,
  task_completed: CheckCircle2, disruption: AlertTriangle, task_cancelled: XCircle,
}

const eventBadgeVariant = (type: string) => {
  if (type === 'task_completed') return 'success' as const
  if (type === 'disruption' || type === 'task_cancelled') return 'error' as const
  if (type === 'agent_thinking' || type === 'task_claimed') return 'warning' as const
  return 'default' as const
}

export function EventCard({ event, index }: EventCardProps) {
  const agentKey = event.agent_id ?? ''
  const AgentIcon = agentIcons[agentKey] ?? MessageSquare
  const EventIcon = eventTypeIcons[event.event_type] ?? Plus
  const borderColor = agentBorderColors[agentKey] ?? 'border-l-gray-300'

  const time = new Date(event.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      className={cn(
        'relative border-l-2 rounded-r bg-white border border-gray-200 px-2.5 py-2',
        borderColor,
        event.event_type === 'disruption' && 'bg-red-50 border-red-200',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <div className="mt-0.5 text-gray-400">
            <AgentIcon size={12} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {event.agent_id && (
                <Badge variant={eventBadgeVariant(event.event_type)}>
                  <EventIcon size={8} />
                  {AGENT_LABELS[event.agent_id as AgentId] ?? event.agent_id}
                </Badge>
              )}
              <span className="text-xs font-medium text-gray-800 truncate">
                {event.title}
              </span>
            </div>
            {event.detail && (
              <p className="mt-0.5 text-[10px] text-gray-500 leading-relaxed line-clamp-2">
                {event.detail}
              </p>
            )}
          </div>
        </div>
        <span className="text-[9px] text-gray-400 font-mono whitespace-nowrap mt-0.5">
          {time}
        </span>
      </div>
    </motion.div>
  )
}

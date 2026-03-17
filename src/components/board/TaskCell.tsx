import { motion } from 'framer-motion'
import type { Task, TaskStatus } from '../../types/board'
import { cn } from '../../lib/cn'

interface TaskCellProps {
  tasks: Task[]
  status: TaskStatus
}

const bulbColors: Record<TaskStatus, string> = {
  needed: 'bg-gray-300',
  in_progress: 'bg-amber-400',
  done: 'bg-emerald-500',
  cancelled: 'bg-red-300',
}

const glowColors: Record<TaskStatus, string> = {
  needed: '',
  in_progress: 'shadow-[0_0_6px_rgba(251,191,36,0.6)]',
  done: 'shadow-[0_0_6px_rgba(16,185,129,0.5)]',
  cancelled: '',
}

export function TaskCell({ tasks, status }: TaskCellProps) {
  if (tasks.length === 0) return <div className="min-h-[20px] flex items-center justify-center" />

  // Only show one bulb: the most recent task
  const task = tasks[tasks.length - 1]

  return (
    <div className="flex items-center justify-center min-h-[20px]">
      <motion.div
        key={task.id}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: status === 'cancelled' ? 0.4 : 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
        className={cn(
          'h-2.5 w-2.5 rounded-full',
          bulbColors[status],
          glowColors[status],
          status === 'in_progress' && 'animate-pulse',
        )}
        title={task.type.replace(/_/g, ' ')}
      />
    </div>
  )
}

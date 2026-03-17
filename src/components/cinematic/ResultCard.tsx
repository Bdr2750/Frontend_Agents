import { motion } from 'framer-motion'
import { CheckCircle2, ArrowRight } from 'lucide-react'
import { useBoardStore } from '../../stores/boardStore'

export function ResultCard() {
  const board = useBoardStore((s) => s.board)
  const resultDone = useBoardStore((s) => s.visualDone.result ?? false)

  // Only show when the Result agent's Done bulb is visually ON
  const resultTask = board?.tasks
    ? [...board.tasks].reverse().find(
        (t) => t.type === 'make_decision' && t.status === 'done',
      )
    : undefined

  if (!resultDone || !resultTask) return null

  const rec = resultTask.output_data?.recommendation as Record<string, unknown> | undefined
  if (!rec) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl bg-white/60 px-4 py-2"
    >
      <div className="flex items-start gap-2">
        <CheckCircle2 size={12} className="text-emerald-500 mt-0.5 shrink-0" />
        <div className="min-w-0">
          {rec.selected_option_title != null && (
            <p className="text-xs font-medium text-gray-900">{`${rec.selected_option_title}`}</p>
          )}
          {rec.recommendation != null && (
            <p className="mt-0.5 text-[11px] text-gray-700 leading-relaxed">{`${rec.recommendation}`}</p>
          )}
          {Array.isArray(rec.next_steps) && rec.next_steps.length > 0 && (
            <div className="mt-1.5 flex flex-col gap-0.5">
              {(rec.next_steps as string[]).map((step, i) => (
                <div key={i} className="flex items-center gap-1 text-[10px] text-gray-600">
                  <ArrowRight size={8} className="text-gray-400" />
                  {step}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

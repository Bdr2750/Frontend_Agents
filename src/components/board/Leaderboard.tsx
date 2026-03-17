import { useState, useEffect, useCallback } from 'react'
import { motion, Reorder } from 'framer-motion'
import { Minus, GripVertical } from 'lucide-react'
import { useBoardStore } from '../../stores/boardStore'
import { cn } from '../../lib/cn'

interface Criterion {
  key: string
  label: string
  weight: number
}

interface OptionRow {
  id: string
  title: string
  scores: Record<string, number | null>
  total: number | null
  isWinner: boolean
  rank: number | null
}

type BoardType = ReturnType<typeof useBoardStore.getState>['board']

function findCriteriaTask(board: BoardType) {
  if (!board) return null
  return [...board.tasks]
    .reverse()
    .find((t) => (t.type === 'apply_criteria' || t.type === 'recalculate_criteria') && t.status === 'done') ?? null
}

function extractCriteria(board: BoardType): Criterion[] {
  const task = findCriteriaTask(board)
  if (!task) return []

  // Criteria agent now outputs { criteria: { criteria: [...], analysis: "..." } }
  const output = task.output_data?.criteria as Record<string, unknown> | undefined
  if (!output) return []

  const raw = (output.criteria ?? []) as Array<Record<string, unknown>>
  if (!Array.isArray(raw) || raw.length === 0) return []

  return raw.map((c) => ({
    key: String(c.key ?? ''),
    label: String(c.label ?? c.key ?? ''),
    weight: Number(c.weight ?? 0),
  }))
}

function findResultTask(board: BoardType) {
  if (!board) return null
  return [...board.tasks]
    .reverse()
    .find((t) => t.type === 'make_decision' && t.status === 'done') ?? null
}

function extractOptions(board: BoardType, criteria: Criterion[], showScores: boolean, showWinner: boolean): OptionRow[] {
  if (!board) return placeholder()

  const optionsTask = [...board.tasks]
    .reverse()
    .find((t) => (t.type === 'generate_options' || t.type === 'recalculate_options') && t.status === 'done')

  if (!optionsTask) return placeholder()

  const rawOptions = (optionsTask.output_data?.options ?? []) as Array<Record<string, unknown>>
  if (rawOptions.length === 0) return placeholder()

  // Scores come from the Result agent now (not Criteria)
  const resultTask = findResultTask(board)
  const resultOutput = resultTask?.output_data?.recommendation as Record<string, unknown> | undefined
  const rankedOptions = (
    showScores && resultOutput
      ? (resultOutput.ranked_options ?? [])
      : []
  ) as Array<Record<string, unknown>>

  const winnerId = showWinner
    ? (resultOutput?.selected_option_id as string | undefined)
    : undefined

  const rows: OptionRow[] = rawOptions.slice(0, 4).map((opt) => {
    const id = (opt.id ?? opt.title ?? '') as string
    const title = (opt.title ?? id) as string

    const scored = rankedOptions.find(
      (r) => r.id === id || r.title === title
    )

    const scores: Record<string, number | null> = {}
    if (scored && criteria.length > 0) {
      const scoredScores = (scored.scores ?? {}) as Record<string, unknown>
      for (const c of criteria) {
        scores[c.key] = toNum(scoredScores[c.key])
      }
    }

    return {
      id,
      title: title.length > 35 ? title.slice(0, 33) + '...' : title,
      scores,
      total: scored ? toNum(scored.weighted_total) : null,
      isWinner: winnerId != null && (id === winnerId || title === winnerId),
      rank: scored?.rank != null ? Number(scored.rank) : null,
    }
  })

  while (rows.length < 4) {
    rows.push({ id: `empty-${rows.length}`, title: '--', scores: {}, total: null, isWinner: false, rank: null })
  }

  // Sort by rank when available (rank 1 first)
  const hasRanks = rows.some((r) => r.rank != null)
  if (hasRanks) {
    rows.sort((a, b) => {
      if (a.rank == null && b.rank == null) return 0
      if (a.rank == null) return 1
      if (b.rank == null) return -1
      return a.rank - b.rank
    })
  }

  return rows
}

function toNum(v: unknown): number | null {
  if (v == null) return null
  const n = Number(v)
  return isNaN(n) ? null : Math.round(n * 10) / 10
}

function placeholder(): OptionRow[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: `placeholder-${i}`,
    title: '--',
    scores: {},
    total: null,
    isWinner: false,
    rank: null,
  }))
}

const RANK_BADGES: Record<number, { emoji: string; bg: string; border: string; text: string }> = {
  1: { emoji: '🥇', bg: 'bg-amber-50', border: 'border-amber-400', text: 'text-amber-700' },
  2: { emoji: '🥈', bg: 'bg-gray-100', border: 'border-gray-400', text: 'text-gray-600' },
  3: { emoji: '🥉', bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-700' },
  4: { emoji: '4', bg: 'bg-slate-50', border: 'border-slate-300', text: 'text-slate-500' },
}

function RankBadge({ rank }: { rank: number }) {
  const badge = RANK_BADGES[rank] ?? RANK_BADGES[4]
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20, delay: (rank - 1) * 0.08 }}
      className={cn(
        'flex items-center justify-center w-12 h-12 rounded-full border-2 text-2xl font-bold shadow-md flex-shrink-0',
        badge.bg, badge.border, badge.text,
      )}
    >
      {badge.emoji}
    </motion.div>
  )
}

function ScoreCell({ value, highlight }: { value: number | null; highlight: boolean }) {
  if (value == null) {
    return (
      <div className="text-center min-w-[50px]">
        <Minus size={14} className="inline text-gray-400" />
      </div>
    )
  }
  return (
    <div className={cn(
      'text-center text-lg font-bold font-mono min-w-[50px]',
      highlight ? 'text-emerald-700' : 'text-gray-800'
    )}>
      {value}
    </div>
  )
}

function LeaderboardRow({ row, headers, index, isDraggable }: {
  row: OptionRow
  headers: Array<{ key: string; label: string }>
  index: number
  isDraggable: boolean
}) {
  const displayRank = index + 1

  return (
    <div
      className={cn(
        'flex items-center gap-4 px-4 py-3 rounded-xl transition-colors',
        row.isWinner && 'bg-emerald-500/10',
        isDraggable && 'cursor-grab active:cursor-grabbing',
      )}
    >
      {/* Drag handle + rank badge */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {isDraggable && (
          <GripVertical size={18} className="text-gray-400 flex-shrink-0" />
        )}
        {row.rank != null ? (
          <RankBadge rank={displayRank} />
        ) : (
          <div className="w-12 h-12 flex-shrink-0" />
        )}
      </div>

      {/* Title */}
      <div className="flex-1 min-w-0">
        <span className={cn(
          'text-lg font-bold italic tracking-wide drop-shadow-sm block truncate',
          row.title === '--' ? 'text-gray-400 font-normal shadow-none' : row.isWinner ? 'text-emerald-800' : 'text-gray-900',
        )}>
          {row.title}
        </span>
      </div>

      {/* Scores */}
      <div className="flex items-center gap-4 flex-shrink-0">
        {headers.map((h) => (
          <ScoreCell key={h.key} value={row.scores[h.key] ?? null} highlight={row.isWinner} />
        ))}

        {/* Total */}
        <div className={cn(
          'text-center text-xl font-mono font-extrabold min-w-[60px]',
          row.total == null ? '' : row.isWinner ? 'text-emerald-700' : 'text-gray-900',
        )}>
          {row.total != null ? row.total : <Minus size={14} className="inline text-gray-400" />}
        </div>
      </div>
    </div>
  )
}

export function Leaderboard() {
  const board = useBoardStore((s) => s.board)
  const visualDone = useBoardStore((s) => s.visualDone)

  // Gate each section on the corresponding agent's Done bulb
  const optionsDone = visualDone.options ?? false
  const criteriaDone = visualDone.criteria ?? false
  const resultDone = visualDone.result ?? false

  const criteria = criteriaDone ? extractCriteria(board) : []
  const agentRows = optionsDone ? extractOptions(board, criteria, resultDone, resultDone) : placeholder()

  // User-reordered list — reset when agent data changes
  const [orderedRows, setOrderedRows] = useState<OptionRow[]>(agentRows)
  const [userReordered, setUserReordered] = useState(false)

  // Sync from agent data when results change (and user hasn't dragged yet, or new data arrived)
  const agentKey = agentRows.map((r) => r.id + (r.rank ?? '')).join(',')
  useEffect(() => {
    setOrderedRows(agentRows)
    setUserReordered(false)
  }, [agentKey])

  const handleReorder = useCallback((newOrder: OptionRow[]) => {
    setOrderedRows(newOrder)
    setUserReordered(true)
  }, [])

  const formatWeight = (w: number) => `${Math.round(w * 100)}%`

  // Placeholder headers when criteria haven't been chosen yet
  const placeholderHeaders = [
    { key: '_1', label: '--' },
    { key: '_2', label: '--' },
    { key: '_3', label: '--' },
  ]

  const headers = criteria.length > 0 ? criteria : placeholderHeaders

  const canDrag = resultDone && orderedRows.some((r) => r.rank != null)

  return (
    <div className="flex items-start justify-center pb-4 pt-2 bg-white">
      <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-red-500/80 w-[740px] overflow-hidden shadow-xl drop-shadow-2xl">

        {/* Label */}
        <div className="absolute top-6 left-6 px-3 py-1 bg-[#FFE9D6] border border-red-400 shadow-sm text-red-900 font-bold italic z-10 text-sm">
          Leaderboard
        </div>

        {/* Drag hint */}
        {canDrag && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-6 right-6 px-3 py-1 bg-blue-50 border border-blue-300 rounded-full text-blue-700 text-xs font-medium z-10 flex items-center gap-1"
          >
            <GripVertical size={12} />
            Drag to reorder
          </motion.div>
        )}

        <div className="pt-16 px-6 pb-6 w-full">
          {/* Header row */}
          <div className="flex items-center gap-4 px-4 pb-3 border-b-2 border-red-500/50">
            <div className="flex items-center gap-2 flex-shrink-0" style={{ width: canDrag ? '86px' : '64px' }}>
              <span className="font-bold italic opacity-90 text-[13px] tracking-wide">
                {resultDone ? 'Rank' : '#'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="font-bold italic opacity-90 text-[13px] tracking-wide">
                {resultDone ? 'Ranking' : 'Options'}
              </span>
            </div>
            <div className="flex items-center gap-4 flex-shrink-0">
              {headers.map((h) => (
                <div key={h.key} className="text-center min-w-[50px]">
                  <span className="font-bold italic opacity-90 text-[13px] tracking-wide">
                    {h.label}
                  </span>
                  {'weight' in h && (h as Criterion).weight > 0 && (
                    <span className="font-bold text-red-700 block text-[10px] mt-0.5">
                      {formatWeight((h as Criterion).weight)}
                    </span>
                  )}
                </div>
              ))}
              <div className="text-center min-w-[60px]">
                <span className="font-bold italic opacity-90 text-[13px] tracking-wide">Total</span>
              </div>
            </div>
          </div>

          {/* Rows — draggable when results are in */}
          {canDrag ? (
            <Reorder.Group
              axis="y"
              values={orderedRows}
              onReorder={handleReorder}
              className="flex flex-col gap-1 mt-1"
            >
              {orderedRows.map((row, i) => (
                <Reorder.Item
                  key={row.id}
                  value={row}
                  className="list-none"
                  whileDrag={{
                    scale: 1.02,
                    boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                    borderRadius: '12px',
                    background: '#fff',
                    zIndex: 50,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                >
                  <LeaderboardRow row={row} headers={headers} index={i} isDraggable={true} />
                </Reorder.Item>
              ))}
            </Reorder.Group>
          ) : (
            <div className="flex flex-col gap-1 mt-1">
              {orderedRows.map((row, i) => (
                <motion.div
                  key={row.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <LeaderboardRow row={row} headers={headers} index={i} isDraggable={false} />
                </motion.div>
              ))}
            </div>
          )}

          {/* User reordered indicator */}
          {userReordered && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-center text-xs text-gray-500 italic"
            >
              ✏️ You've customized the ranking
            </motion.div>
          )}
        </div>
      </div>
    </div>
  )
}

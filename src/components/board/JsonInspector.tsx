import { useState } from 'react'
import { ChevronDown, ChevronRight, Code2 } from 'lucide-react'
import { useBoardStore } from '../../stores/boardStore'

export function JsonInspector() {
  const [expanded, setExpanded] = useState(false)
  const board = useBoardStore((s) => s.board)

  return (
    <div className="border-t border-gray-200">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-1.5 px-3 py-1.5 text-[10px] text-gray-500 hover:text-gray-700 transition-colors"
      >
        {expanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
        <Code2 size={10} />
        <span className="font-medium">Raw JSON</span>
      </button>
      {expanded && (
        <div className="px-3 pb-2">
          <pre className="max-h-[200px] overflow-auto rounded bg-gray-50 border border-gray-200 p-2 text-[9px] font-mono text-gray-600 leading-relaxed">
            {board ? JSON.stringify(board, null, 2) : 'No data'}
          </pre>
        </div>
      )}
    </div>
  )
}

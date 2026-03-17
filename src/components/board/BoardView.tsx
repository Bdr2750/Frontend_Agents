import { BoardMatrix } from './BoardMatrix'
import { Leaderboard } from './Leaderboard'
import { PersonaBoard } from './PersonaBoard'
import { HostAgentCard } from './HostAgentCard'

export function BoardView() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 px-4 py-2 bg-white">
        <h2 className="text-sm font-semibold text-gray-700">Coordination Board</h2>
      </div>
      <div className="flex-1 overflow-auto bg-white flex flex-row items-start justify-center pt-2 gap-8 px-6">
        <div style={{ transform: 'scale(0.92)', transformOrigin: 'top center', marginBottom: '-8%' }} className="flex flex-col items-center">
          <BoardMatrix />
          <Leaderboard />
        </div>
        <div className="shrink-0 mt-8">
          <PersonaBoard />
          <HostAgentCard />
        </div>
      </div>
    </div>
  )
}

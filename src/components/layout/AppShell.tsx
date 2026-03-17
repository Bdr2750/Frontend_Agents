import { useBoardStore } from '../../stores/boardStore'
import { CinematicView } from '../cinematic/CinematicView'
import { BoardView } from '../board/BoardView'

export function AppShell() {
  useBoardStore()

  return (
    <div className="flex h-screen flex-col text-[13px]">

      <main className="flex-1 flex overflow-hidden">
        <div className="w-[380px] min-w-[320px] overflow-hidden bg-white">
          <CinematicView />
        </div>
        <div className="flex-1 overflow-hidden">
          <BoardView />
        </div>
      </main>
    </div>
  )
}

import { MessageSquare } from 'lucide-react'
import { useBoardStore } from '../../stores/boardStore'
import { ScenarioButtons } from './ScenarioButtons'
import { ResultCard } from './ResultCard'
import { ChatInput } from '../board/ChatInput'

export function CinematicView() {
  const board = useBoardStore((s) => s.board)

  return (
    <div className="flex h-full flex-col p-4 gap-4">
      {/* Scenario Launcher card */}
      <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-red-500/80 overflow-hidden shadow-xl drop-shadow-2xl flex flex-col flex-1 min-h-0">
        {/* Label badge */}
        <div className="absolute top-5 left-6 px-3 py-1 bg-[#FEE2E2] border border-red-400 shadow-sm text-red-900 font-bold italic z-10 text-sm">
          Scenario Launcher
        </div>

        {/* User expression */}
        {board?.user_expression && (
          <div className="mt-16 mx-6 mb-3 rounded-xl bg-white/60 px-4 py-2">
            <div className="flex items-start gap-2">
              <MessageSquare size={12} className="text-indigo-500 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-gray-400 font-medium">User expressed</span>
                <p className="text-xs text-gray-800 mt-0.5 italic">
                  &ldquo;{board.user_expression}&rdquo;
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Results area */}
        <div className={`flex-1 overflow-auto px-6 py-2 min-h-0 ${!board?.user_expression ? 'mt-16' : ''}`}>
          <ResultCard />
        </div>

        {/* Disrupt button (contextual) */}
        <div className="px-6 py-2 mt-auto">
          <ScenarioButtons />
        </div>

        {/* Chat input at the bottom */}
        <div className="px-6 pb-6 pt-2">
          <ChatInput />
        </div>
      </div>

      {/* Demo Cinematic card */}
      <ScenarioDemoCard />
    </div>
  )
}

function ScenarioDemoCard() {
  return (
    <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-red-500/80 overflow-hidden shadow-xl drop-shadow-2xl shrink-0">
      <div className="absolute top-5 left-6 px-3 py-1 bg-[#FEE2E2] border border-red-400 shadow-sm text-red-900 font-bold italic z-10 text-sm">
        Demo
      </div>
      <div className="pt-14 px-6 pb-6">
        <DemoCinematicTrigger />
      </div>
    </div>
  )
}

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Play } from 'lucide-react'
import { cn } from '../../lib/cn'
import { DemoCinematic } from './DemoCinematic'
import { OutroCinematic } from './OutroCinematic'

function DemoCinematicTrigger() {
  const [loading, setLoading] = useState(false)
  const [activePersona, setActivePersona] = useState<'grandmother' | 'student' | 'businessman' | null>(null)
  const [lastPersona, setLastPersona] = useState<'grandmother' | 'student' | 'businessman' | null>(null)
  const [showOutro, setShowOutro] = useState(false)
  const waitingForResult = useRef(false)

  const resultSpeechDone = useBoardStore((s) => s.resultSpeechDone)
  const setResultSpeechDone = useBoardStore((s) => s.setResultSpeechDone)

  const handleDemoComplete = async () => {
    const persona = activePersona
    setLastPersona(activePersona)
    setActivePersona(null)
    setLoading(true)
    setResultSpeechDone(false)
    waitingForResult.current = true

    let message = "I wish I could see my grandkids in New York from Chicago"
    if (persona === 'student') message = "I wish I could see my friends for the capstone project in Miami from Chicago"
    if (persona === 'businessman') message = "I need to get to Indianapolis for this meeting from Chicago"

    try {
      await fetch('https://backend-agent-2tob.onrender.com/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
    } catch (e) {
      console.error('Failed to trigger chat scenario:', e)
    } finally {
      setLoading(false)
    }
  }

  // When result agent finishes speaking after a demo, show the outro
  useEffect(() => {
    if (resultSpeechDone && waitingForResult.current) {
      waitingForResult.current = false
      setShowOutro(true)
    }
  }, [resultSpeechDone])

  return (
    <div className="flex flex-col gap-2">
      <button
        onClick={() => setActivePersona('grandmother')}
        disabled={loading}
        className={cn(
          'flex items-center gap-2 rounded-xl bg-white/70 px-4 py-2 text-[12px] font-bold italic text-red-900 transition-all hover:bg-white/90 w-full justify-center',
          loading && 'opacity-50 cursor-wait',
        )}
      >
        <Play size={12} />
        Grandmother Demo
      </button>

      <button
        onClick={() => setActivePersona('student')}
        disabled={loading}
        className={cn(
          'flex items-center gap-2 rounded-xl bg-white/70 px-4 py-2 text-[12px] font-bold italic text-red-900 transition-all hover:bg-white/90 w-full justify-center',
          loading && 'opacity-50 cursor-wait',
        )}
      >
        <Play size={12} />
        Student Demo
      </button>

      <button
        onClick={() => setActivePersona('businessman')}
        disabled={loading}
        className={cn(
          'flex items-center gap-2 rounded-xl bg-white/70 px-4 py-2 text-[12px] font-bold italic text-red-900 transition-all hover:bg-white/90 w-full justify-center',
          loading && 'opacity-50 cursor-wait',
        )}
      >
        <Play size={12} />
        Businessman Demo
      </button>

      {activePersona && createPortal(
        <DemoCinematic
          persona={activePersona}
          onComplete={handleDemoComplete}
          onClose={() => setActivePersona(null)}
        />,
        document.body,
      )}

      {showOutro && createPortal(
        <OutroCinematic
          persona={lastPersona || 'grandmother'}
          onClose={() => setShowOutro(false)}
        />,
        document.body,
      )}
    </div>
  )
}

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import { useBoardStore } from '../../stores/boardStore'
import type { AgentId, Task } from '../../types/board'
import { BOARD_AGENTS, AGENT_LABELS } from '../../types/board'
import { AgentRow } from './AgentRow'
import { BoardConnections, type BoltEffects } from './BoardConnections'
import { cn } from '../../lib/cn'

// Voice config per agent — different rate and preferred voice (no pitch override for criteria)
export const AGENT_VOICE_CONFIG: Record<AgentId, { pitch: number; rate: number; preferredVoice: string }> = {
  host: { pitch: 1.15, rate: 1.1, preferredVoice: 'Google UK English Male' },
  options: { pitch: 1.05, rate: 1.1, preferredVoice: 'Google UK English Male' },
  criteria: { pitch: 1.1, rate: 1.1, preferredVoice: 'Google UK English Female' },
  result: { pitch: 0.95, rate: 1.1, preferredVoice: 'Google UK English Female' },
  plan_b: { pitch: 1.0, rate: 1.1, preferredVoice: 'Google US English' },
}

// Pool of random sentences each agent can say when activated
const AGENT_PHRASES: Record<AgentId, string[]> = {
  host: [
    "Incoming request! Let me triage this.",
    "I'm on it! Let me profile the situation.",
    "New case detected. Analyzing context now.",
    "Roger that! Starting the intake process.",
  ],
  options: [
    "Time to brainstorm some possibilities!",
    "Let me cook up some alternatives for you.",
    "Generating creative solutions now!",
    "Exploring every angle. Stand by!",
  ],
  criteria: [
    "Let me weigh the important factors here.",
    "Applying the scoring framework now.",
    "Evaluating what matters most in this case.",
    "Running the criteria analysis. Hold tight!",
  ],
  result: [
    "Crunching the final numbers!",
    "Compiling the verdict now.",
    "Almost there — assembling the recommendation.",
    "Let me pull it all together for you.",
  ],
  plan_b: [
    "Whoa, disruption detected! Adjusting course.",
    "Change of plans! Let me recalculate.",
    "Curveball incoming! I'm on it.",
    "New variable detected. Recalibrating!",
  ],
}

// Speech synthesis helper — returns a Promise that resolves when speech ends
export function doSpeak(text: string, cfg: { pitch: number; rate: number; preferredVoice: string }): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) { resolve(); return }
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = cfg.rate
    utterance.pitch = cfg.pitch
    utterance.volume = 0.9
    // Fallback: resolve after a timeout estimated from text length, even if onend never fires
    const estimatedMs = Math.max(10000, text.length * 100)
    const fallback = setTimeout(resolve, estimatedMs)
    utterance.onend = () => { clearTimeout(fallback); resolve() }
    utterance.onerror = () => { clearTimeout(fallback); resolve() }
    const trySpeak = () => {
      const voices = window.speechSynthesis.getVoices()
      const preferredVoice = voices.find((v) => v.name.includes(cfg.preferredVoice))
      const fallbackVoice = voices.find((v) =>
        v.name.includes('Google US English') || v.name.includes('Google UK English')
      )
      if (preferredVoice) utterance.voice = preferredVoice
      else if (fallbackVoice) utterance.voice = fallbackVoice
      setTimeout(() => window.speechSynthesis.speak(utterance), 100)
    }
    const voices = window.speechSynthesis.getVoices()
    if (voices.length > 0) {
      trySpeak()
    } else {
      const onReady = () => {
        trySpeak()
        window.speechSynthesis.removeEventListener('voiceschanged', onReady)
      }
      window.speechSynthesis.addEventListener('voiceschanged', onReady)
    }
  })
}

// Speech synthesis — agent announces itself: "Hi! I'm the X agent! [random phrase]"
function speakAgent(agentId: AgentId): Promise<void> {
  const name = AGENT_LABELS[agentId]
  const cfg = AGENT_VOICE_CONFIG[agentId]
  const phrases = AGENT_PHRASES[agentId]
  const phrase = phrases[Math.floor(Math.random() * phrases.length)]
  const text = `Hi! I'm the ${name} agent! ${phrase}`
  return doSpeak(text, cfg)
}

// Result agent speaks the recommendation when done
function speakResult(recommendation: string, bestTitle: string): Promise<void> {
  const cfg = AGENT_VOICE_CONFIG.result
  const text = recommendation
    ? `So here's what I'd recommend. ${recommendation}`
    : `The best solution is: ${bestTitle}`
  return doSpeak(text, cfg)
}

// Map task types to the agent that HANDLES them
const taskTypeToAgent: Record<string, AgentId> = {
  translate_need: 'host',
  generate_options: 'options',
  recalculate_options: 'options',
  apply_criteria: 'criteria',
  recalculate_criteria: 'criteria',
  make_decision: 'result',
  disrupt: 'plan_b',
}

// Visual gates: gated agents queue 'needed' instead of showing immediately
const VISUAL_GATES: Partial<Record<AgentId, AgentId[]>> = {
  result: ['options', 'criteria'],
}

interface BulbState {
  activeBulb: string | null
  doneOn: boolean
}

function getAgentStatus(tasks: Task[], agentId: AgentId, epoch: number): string | null {
  const agentTasks = tasks.filter(
    (t) => taskTypeToAgent[t.type] === agentId && t.status !== 'cancelled' && t.version === epoch,
  )
  const latest = agentTasks.length > 0 ? agentTasks[agentTasks.length - 1] : null
  return latest?.status ?? null
}

function initBulbs(): Record<AgentId, BulbState> {
  const b: Record<string, BulbState> = {}
  for (const id of BOARD_AGENTS) {
    b[id] = { activeBulb: null, doneOn: false }
  }
  return b as Record<AgentId, BulbState>
}

export function BoardMatrix() {
  const board = useBoardStore((s) => s.board)
  const setVisualDone = useBoardStore((s) => s.setVisualDone)
  const setResultSpeechDone = useBoardStore((s) => s.setResultSpeechDone)

  // Per-agent visual bulb state — centrally managed
  const [bulbs, setBulbs] = useState<Record<AgentId, BulbState>>(initBulbs)

  // Which agent is currently speaking (for mouth animation)
  const [speakingAgent, setSpeakingAgent] = useState<AgentId | null>(null)

  // Global transition queue — processes one item at a time with 3s gaps
  const queueRef = useRef<Array<{ agentId: AgentId; status: string }>>([])
  const timerRef = useRef<number | undefined>(undefined)
  const isProcessingRef = useRef(false)
  const prevStatusRef = useRef<Record<string, string | null>>({})
  const isFirstRef = useRef(true)
  const prevEpochRef = useRef<number>(board?.epoch ?? 1)
  const spokenRef = useRef<Set<string>>(new Set())
  const planBSpokeRef = useRef(false)

  // Lightning bolt state
  const [boltEffects, setBoltEffects] = useState<BoltEffects>({
    optionsToAnd: false,
    criteriaToAnd: false,
    andToResult: false,
  })
  const circuitCallbackRef = useRef<(() => void) | null>(null)

  // Compute current backend status for each displayed agent
  const agentStatuses = useMemo(() => {
    if (!board) return {} as Record<string, string | null>
    const result: Record<string, string | null> = {}
    for (const agentId of BOARD_AGENTS) {
      result[agentId] = getAgentStatus(board.tasks, agentId, board.epoch)
    }
    return result
  }, [board])

  // Cleanup on unmount
  useEffect(() => {
    return () => window.clearTimeout(timerRef.current)
  }, [])

  // Apply one transition to the bulb state and return a promise
  // that resolves when any triggered speech finishes
  function applyTransition(agentId: AgentId, status: string): Promise<void> {
    let speechPromise: Promise<void> | null = null

    // Wait 3 seconds when Plan B alarm turns on before moving to the next step
    if (agentId === 'plan_b' && status === 'needed') {
      speechPromise = new Promise((resolve) => setTimeout(resolve, 3000))
    }

    // Speak ONCE when transitioning to in_progress — outside state updater to avoid React double-call
    if (status === 'in_progress' && !spokenRef.current.has(agentId)) {
      spokenRef.current.add(agentId)
      setSpeakingAgent(agentId)
      speechPromise = speakAgent(agentId).finally(() => setSpeakingAgent(null))
    }

    // Result agent announces the best solution — only if Plan B hasn't already spoken
    if (agentId === 'result' && status === 'done' && !planBSpokeRef.current) {
      const liveBoard = useBoardStore.getState().board
      if (liveBoard) {
        const resultTask = [...liveBoard.tasks].reverse().find(
          (t) => t.type === 'make_decision' && t.status === 'done',
        )
        // Only speak if this decision was NOT generated by Plan B (Plan B handles its own speech)
        if (resultTask?.created_by !== 'plan_b') {
          const rec = resultTask?.output_data?.recommendation as Record<string, unknown> | undefined
          if (rec?.selected_option_title) {
            window.speechSynthesis?.cancel()
            setSpeakingAgent('result')
            speechPromise = speakResult(
              String(rec.recommendation ?? ''),
              String(rec.selected_option_title),
            ).finally(() => { setSpeakingAgent(null); setResultSpeechDone(true) })
          }
        }
      }
    }

    // Plan B done: keep yellow, WAIT for all new sub-tasks to finish (poll the store),
    // THEN update leaderboard, transition to done, and speak the final result
    if (agentId === 'plan_b' && status === 'done') {
      planBSpokeRef.current = true

      // Keep Plan B yellow while we wait for new data
      setBulbs((prev) => ({
        ...prev,
        plan_b: { activeBulb: 'in_progress', doneOn: false },
      }))
      // Remove queued transitions for sub-agents — we'll handle them ourselves
      queueRef.current = queueRef.current.filter(
        (item) => !['options', 'criteria', 'result'].includes(item.agentId),
      )

      // Poll the store every 500ms until the NEW make_decision task is done
      // (the one created by Plan B in the current epoch)
      return new Promise<void>((resolve) => {
        const currentEpoch = useBoardStore.getState().board?.epoch ?? 1
        const pollInterval = setInterval(() => {
          const liveBoard = useBoardStore.getState().board
          if (!liveBoard) return

          // Check if ALL new sub-tasks are done in this epoch
          const newDecision = [...liveBoard.tasks].reverse().find(
            (t) => t.type === 'make_decision' && t.status === 'done' && t.version === currentEpoch,
          )
          const newOptions = [...liveBoard.tasks].reverse().find(
            (t) => t.type === 'recalculate_options' && t.status === 'done' && t.version === currentEpoch,
          )
          const newCriteria = [...liveBoard.tasks].reverse().find(
            (t) => t.type === 'recalculate_criteria' && t.status === 'done' && t.version === currentEpoch,
          )

          if (!newDecision || !newOptions || !newCriteria) return // not ready yet

          // ALL new data is ready — stop polling
          clearInterval(pollInterval)

          // Step 1: Update sub-agent bulbs and leaderboard visualDone
          setBulbs((prev) => {
            const next = { ...prev }
            for (const id of ['options', 'criteria', 'result'] as AgentId[]) {
              next[id] = { activeBulb: null, doneOn: true }
              setVisualDone(id, true)
            }
            // Keep plan_b yellow for a moment while leaderboard renders
            next['plan_b'] = { activeBulb: 'in_progress', doneOn: false }
            return next
          })

          // Step 2: Wait 3s for the leaderboard to fully render with new data
          setTimeout(() => {
            // Step 3: Transition Plan B to done
            setBulbs((prev) => ({
              ...prev,
              plan_b: { activeBulb: null, doneOn: true },
            }))
            setVisualDone('plan_b', true)

            // Step 4: Read the FINAL data and speak the result
            const rec = newDecision.output_data?.recommendation as Record<string, unknown> | undefined
            if (rec?.selected_option_title) {
              window.speechSynthesis?.cancel()
              const cfg = AGENT_VOICE_CONFIG.plan_b
              const recText = String(rec.recommendation ?? '')
              const title = String(rec.selected_option_title)
              const text = recText
                ? `Plans have changed! Here's the new best option. ${recText}`
                : `Plans have changed! The new best solution is: ${title}`
              setSpeakingAgent('plan_b')
              doSpeak(text, cfg).finally(() => {
                setSpeakingAgent(null)
                setResultSpeechDone(true)
                resolve()
              })
            } else {
              resolve()
            }
          }, 3000)
        }, 500)

        // Safety timeout: if data never arrives after 30s, resolve anyway
        setTimeout(() => {
          clearInterval(pollInterval)
          setBulbs((prev) => ({
            ...prev,
            plan_b: { activeBulb: null, doneOn: true },
          }))
          setVisualDone('plan_b', true)
          resolve()
        }, 30000)
      })
    }

    setBulbs((prev) => {
      const next = { ...prev }
      if (status === 'needed') {
        // Turn on alarm bulb, but do NOT clear visualDone —
        // old leaderboard data stays visible until new data arrives
        next[agentId] = { activeBulb: 'needed', doneOn: false }
      } else if (status === 'done') {
        next[agentId] = { activeBulb: null, doneOn: true }
        setVisualDone(agentId, true)
        // Trigger lightning bolt to AND gate
        if (agentId === 'options') {
          setBoltEffects(prev => ({ ...prev, optionsToAnd: true }))
        } else if (agentId === 'criteria') {
          setBoltEffects(prev => ({ ...prev, criteriaToAnd: true }))
        }
      } else {
        next[agentId] = { ...next[agentId], activeBulb: status }
      }
      return next
    })

    return speechPromise ?? Promise.resolve()
  }

  // Process the global queue: apply transition, wait for speech to finish + 1s, then next
  function processQueue() {
    if (queueRef.current.length === 0) {
      isProcessingRef.current = false
      return
    }
    isProcessingRef.current = true

    const item = queueRef.current.shift()!

    // Gate result:needed behind circuit bolt animation
    if (item.agentId === 'result' && item.status === 'needed') {
      setBoltEffects(prev => ({ ...prev, andToResult: true }))
      circuitCallbackRef.current = () => {
        const p = applyTransition(item.agentId, item.status)
        p.then(() => {
          timerRef.current = window.setTimeout(() => {
            timerRef.current = undefined
            processQueue()
          }, 1000)
        })
      }
      return // queue resumes when circuit bolt completes
    }

    // Apply the transition (shows bulb + starts speech)
    const speechDone = applyTransition(item.agentId, item.status)

    // Wait for speech to finish, then wait 1s before processing next item
    speechDone.then(() => {
      timerRef.current = window.setTimeout(() => {
        timerRef.current = undefined
        processQueue()
      }, 1000)
    })
  }

  // Detect epoch changes → reset bulbs for fresh animation cycle
  // but keep visualDone so old leaderboard data persists until replaced
  useEffect(() => {
    if (!board) return
    const currentEpoch = board.epoch
    if (currentEpoch !== prevEpochRef.current) {
      prevEpochRef.current = currentEpoch
      // Clear queue and timer — but preserve Plan B items since it causes epoch bumps mid-run
      queueRef.current = queueRef.current.filter((item) => item.agentId === 'plan_b')
      window.clearTimeout(timerRef.current)
      timerRef.current = undefined
      isProcessingRef.current = false
      // Clear active bulbs (alarm/in_progress) but KEEP doneOn —
      // Done lights stay on so Options/Criteria/Result remain lit during Plan B
      // Also keep Plan B's active bulb if it's currently running
      setBulbs((prev) => {
        const next: Record<string, BulbState> = {}
        for (const id of BOARD_AGENTS) {
          if (id === 'plan_b') {
            next[id] = prev[id] ?? { activeBulb: null, doneOn: false }
          } else {
            next[id] = { activeBulb: null, doneOn: prev[id]?.doneOn ?? false }
          }
        }
        return next as Record<AgentId, BulbState>
      })
      // Clear result visualDone so green highlight disappears immediately
      setVisualDone('result' as AgentId, false)
      setResultSpeechDone(false)
      // Reset prev statuses so new tasks get detected fresh
      // BUT preserve plan_b if it's currently running, so it doesn't re-trigger its in_progress speech
      const oldPlanBStatus = prevStatusRef.current['plan_b']
      const planBSpoken = spokenRef.current.has('plan_b')
      prevStatusRef.current = {}
      if (oldPlanBStatus === 'in_progress') {
        prevStatusRef.current['plan_b'] = 'in_progress'
      }
      spokenRef.current.clear()
      if (planBSpoken) {
        spokenRef.current.add('plan_b')
      }
      planBSpokeRef.current = false
      setBoltEffects({ optionsToAnd: false, criteriaToAnd: false, andToResult: false })
      circuitCallbackRef.current = null
      // Resume processing if Plan B items remain in queue
      if (queueRef.current.length > 0 && !isProcessingRef.current) {
        processQueue()
      }
    }
  }, [board?.epoch])

  // Detect status changes and feed them into the queue
  useEffect(() => {
    if (!board) return

    if (isFirstRef.current) {
      isFirstRef.current = false
      prevStatusRef.current = { ...agentStatuses }
      return
    }

    for (const agentId of BOARD_AGENTS) {
      const prev = prevStatusRef.current[agentId]
      const curr = agentStatuses[agentId]
      if (prev === curr || curr === null) continue

      if (curr === 'needed') {
        const gates = VISUAL_GATES[agentId] ?? []
        if (gates.length === 0) {
          // No gates — show alarm immediately
          const alarmDone = applyTransition(agentId, 'needed')
          // Clear any stale queue items for this agent (new work cycle)
          queueRef.current = queueRef.current.filter((item) => item.agentId !== agentId)
          // If the alarm returns a delay (e.g. Plan B 3s), block the queue until it's done
          if (alarmDone !== undefined) {
            isProcessingRef.current = true
            alarmDone.then(() => {
              isProcessingRef.current = false
              if (queueRef.current.length > 0) processQueue()
            })
          }
        } else {
          // Gated agent — queue it so it shows after predecessors finish
          queueRef.current.push({ agentId, status: 'needed' })
        }
      } else {
        // 'in_progress' or 'done' — goes through the global queue
        queueRef.current.push({ agentId, status: curr })
      }
    }

    prevStatusRef.current = { ...agentStatuses }

    // Start processing if not already running
    if (!isProcessingRef.current && queueRef.current.length > 0) {
      processQueue()
    }
  }, [agentStatuses])

  // Handle bolt animation completion
  const handleBoltComplete = useCallback((bolt: keyof BoltEffects) => {
    if (bolt === 'andToResult') {
      // Circuit complete — clear ALL bolts (including persisted Options/Criteria)
      setBoltEffects({ optionsToAnd: false, criteriaToAnd: false, andToResult: false })
      if (circuitCallbackRef.current) {
        circuitCallbackRef.current()
        circuitCallbackRef.current = null
      }
    } else {
      setBoltEffects(prev => ({ ...prev, [bolt]: false }))
    }
  }, [])

  if (!board) {
    return (
      <div className="flex items-center justify-center h-24 text-gray-400 text-sm">
        Waiting for connection...
      </div>
    )
  }

  // Busy is ON only when a board agent visually shows In Progress
  const isBusy = BOARD_AGENTS.some((id) => bulbs[id]?.activeBulb === 'in_progress')

  return (
    <div className="flex items-start justify-center pt-2 pb-2 bg-white">
      <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-red-500/80 w-[740px] h-[480px] overflow-hidden shadow-xl drop-shadow-2xl">

        {/* SVG Wiring Overlay */}
        <BoardConnections boltEffects={boltEffects} onBoltComplete={handleBoltComplete} />

        {/* Labels & Decorations */}
        <div className="absolute top-6 left-6 px-3 py-1 bg-[#FFE9D6] border border-red-400 shadow-sm text-red-900 font-bold italic z-10 text-sm">
          Agents
        </div>
        <div className="absolute top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#FFE9D6] border border-red-400 shadow-sm text-red-900 font-bold italic z-10 text-sm">
          Status
        </div>

        {/* Top Right "Busy" indicator — reactive: red when any agent is working */}
        <div
          className={cn(
            'absolute top-4 right-6 px-6 py-2 rounded-full border-2 z-10 transition-all duration-300',
            isBusy
              ? 'bg-gradient-to-b from-[#FFA0A0] to-[#E03030] border-red-800 shadow-[0_0_12px_rgba(224,48,48,0.7),inset_0_2px_8px_rgba(255,255,255,0.4),0_4px_8px_rgba(0,0,0,0.3)] animate-pulse'
              : 'bg-gradient-to-b from-[#E6E6FF] to-[#B3B3FF] border-slate-700 shadow-[inset_0_2px_8px_rgba(255,255,255,0.8),0_4px_8px_rgba(0,0,0,0.3)]',
          )}
        >
          <span className={cn('font-extrabold italic text-xs', isBusy ? 'text-white' : 'text-black')}>Busy</span>
        </div>

        {/* Grid Layout inside the board */}
        <div className="absolute inset-0 pt-16 px-8">
          <div className="grid grid-cols-[200px_90px_90px_90px_1fr] grid-rows-[40px_1fr_1fr_1fr_1fr] h-full items-center">

            {/* Headers Row */}
            <div className="col-start-1"></div>
            <div className="col-start-2 flex justify-center items-end pb-2">
              <span className="font-bold italic opacity-90 text-[13px] tracking-wide relative left-1">Alarm</span>
            </div>
            <div className="col-start-3 flex justify-center items-end pb-2">
              <span className="font-bold italic opacity-90 text-[13px] tracking-wide relative left-1">In Progress</span>
            </div>
            <div className="col-start-4 flex justify-center items-end pb-2">
              <span className="font-bold italic opacity-90 text-[13px] tracking-wide relative left-1">Done</span>
            </div>
            <div className="col-start-5"></div>

            {/* Agent Rows */}
            {BOARD_AGENTS.map((agentId) => (
              <AgentRow
                key={agentId}
                agentId={agentId}
                activeBulb={bulbs[agentId]?.activeBulb ?? null}
                doneOn={bulbs[agentId]?.doneOn ?? false}
                isSpeaking={speakingAgent === agentId}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

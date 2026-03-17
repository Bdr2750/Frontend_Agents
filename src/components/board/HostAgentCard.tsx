import { useState, useEffect, useRef } from 'react'
import { useBoardStore } from '../../stores/boardStore'
import { RobotIcon } from './AgentRow'
import { doSpeak, AGENT_VOICE_CONFIG } from './BoardMatrix'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Standalone Host agent card — placed below the Active Persona panel.
 * Shows the Host robot with the same awake/sleeping + speaking animations
 * as the board agents.
 *
 * When the host's translate_need task completes, speaks a two-phase introduction:
 *   Phase 1: "OH! So looking at what the person said, I would imagine it's a {persona}"
 *   Phase 2: "I'm going to be able to assist this person with the help of Options, Criteria,
 *            Results, and Plan B agent. Let me set the alarm for both Options and Criteria
 *            for now. Results will take the lead and Plan B is here in case there's an issue."
 */
export function HostAgentCard() {
    const board = useBoardStore((s) => s.board)

    // Find all non-cancelled translate_need tasks
    const translateTasks = board
        ? board.tasks.filter(
            (t) => t.type === 'translate_need' && t.status !== 'cancelled',
        )
        : []

    const hostTask = translateTasks.length > 0 ? translateTasks[translateTasks.length - 1] : null
    const isFirstTranslateTask = translateTasks.length === 1

    const status = hostTask?.status ?? null
    const isWorking = status === 'in_progress' || status === 'needed'
    const isDone = status === 'done'

    // Speech state
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [speechBubbleText, setSpeechBubbleText] = useState<string | null>(null)
    const spokenTaskIdRef = useRef<string | null>(null)

    // When the FIRST translate_need task completes, run the two-phase speech
    useEffect(() => {
        if (!hostTask || hostTask.status !== 'done') return
        if (!isFirstTranslateTask) return // only speak on the very first question
        if (spokenTaskIdRef.current === hostTask.id) return // already spoken for this task
        spokenTaskIdRef.current = hostTask.id

        const persona = hostTask.output_data?.persona as Record<string, unknown> | undefined
        if (!persona?.probabilities) return

        const probs = persona.probabilities as Record<string, number>

        // Normalize keys
        const g = Number(probs['Grandmother'] || probs['grandmother'] || 0)
        const s = Number(probs['Student'] || probs['student'] || 0)
        const b = Number(probs['Businessman'] || probs['businessman'] || 0)

        // Determine the identified persona
        let personaName = 'person'
        const maxVal = Math.max(g, s, b)
        if (maxVal === g) personaName = 'grandmother'
        else if (maxVal === s) personaName = 'student'
        else if (maxVal === b) personaName = 'businessman'

        const cfg = AGENT_VOICE_CONFIG.host

        const runSpeech = async () => {
            // Phase 1: identify persona
            const phase1Text = `OH! So looking at what the person said, I would imagine it's a ${personaName}.`
            setIsSpeaking(true)
            setSpeechBubbleText(phase1Text)
            await doSpeak(phase1Text, cfg)

            // Small pause between phases
            await new Promise((r) => setTimeout(r, 600))

            // Phase 2: describe collaboration plan
            const phase2Text = `I'm going to be able to assist this person with the help of Options, Criteria, Results, and Plan B agent. Let me set the alarm for both Options and Criteria for now. Results will take the lead and Plan B is here in case there's an issue.`
            setSpeechBubbleText(phase2Text)
            await doSpeak(phase2Text, cfg)

            // Done speaking
            setIsSpeaking(false)
            setSpeechBubbleText(null)
        }

        // Cancel any ongoing speech before starting
        window.speechSynthesis?.cancel()
        runSpeech()

        return () => {
            window.speechSynthesis?.cancel()
        }
    }, [hostTask?.id, hostTask?.status])

    return (
        <div className="flex flex-col items-center justify-center w-[380px] mt-12">
            <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-indigo-500/80 w-full overflow-hidden shadow-xl drop-shadow-2xl">
                <div className="absolute top-4 left-5 px-5 py-2 bg-[#E0E7FF] border border-indigo-400 shadow-md text-indigo-900 font-bold italic z-10 text-lg rounded-lg">
                    Host Agent
                </div>

                <div className="pt-[70px] px-8 pb-8 flex items-center gap-6">
                    {/* Robot — bigger scale */}
                    <div
                        className="transition-transform duration-300 ease-out"
                        style={{
                            transform: (isWorking || isSpeaking) ? 'scale(1.6)' : 'scale(1.25)',
                            transformOrigin: 'center center',
                        }}
                    >
                        <RobotIcon agentId="host" awake={isWorking || isSpeaking || isDone} isSpeaking={isSpeaking} />
                    </div>

                    {/* Info */}
                    <div className="flex flex-col flex-1 min-w-0">
                        <span className="font-bold italic tracking-wide text-2xl text-gray-900 drop-shadow-sm">
                            Triage &amp; Profiling
                        </span>
                    </div>
                </div>
            </div>

            {/* Speech Bubble */}
            <AnimatePresence>
                {speechBubbleText && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -5, scale: 0.95 }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                        className="mt-3 w-full"
                    >
                        <div className="relative bg-white/90 backdrop-blur-sm px-5 py-4 rounded-2xl shadow-lg border border-indigo-200/60">
                            {/* Speech bubble arrow */}
                            <div className="absolute -top-2 left-8 w-4 h-4 bg-white/90 border-l border-t border-indigo-200/60 transform rotate-45" />
                            <p className="text-sm font-medium italic text-gray-800 leading-relaxed">
                                "{speechBubbleText}"
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

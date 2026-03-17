import type { AgentId } from '../../types/board'
import { AGENT_LABELS } from '../../types/board'
import { cn } from '../../lib/cn'

interface AgentRowProps {
  agentId: AgentId
  activeBulb: string | null   // 'needed' | 'in_progress' | null
  doneOn: boolean
  isSpeaking?: boolean
}

const columns = ['needed', 'in_progress', 'done'] as const

// Glass style bases
const bulbBase = 'relative w-10 h-10 rounded-full border border-slate-600/50 shadow-[inset_-2px_-4px_8px_rgba(0,0,0,0.4),0_8px_16px_rgba(0,0,0,0.5)]'

const bulbOn: Record<string, string> = {
  needed: 'bg-[radial-gradient(circle_at_30%_30%,#faa_0%,#f44_50%,#900_100%)] shadow-[0_0_15px_rgba(248,113,113,0.8),inset_-2px_-4px_8px_rgba(0,0,0,0.4),0_8px_16px_rgba(0,0,0,0.5)]',
  in_progress: 'bg-[radial-gradient(circle_at_30%_30%,#ffa_0%,#fb4_50%,#b70_100%)] shadow-[0_0_15px_rgba(251,191,36,0.8),inset_-2px_-4px_8px_rgba(0,0,0,0.4),0_8px_16px_rgba(0,0,0,0.5)]',
  done: 'bg-[radial-gradient(circle_at_30%_30%,#afa_0%,#4c7_50%,#073_100%)] shadow-[0_0_15px_rgba(16,185,129,0.8),inset_-2px_-4px_8px_rgba(0,0,0,0.4),0_8px_16px_rgba(0,0,0,0.5)]',
}

// The cool blue/purple glass color from the image mockup
const bulbOff = 'bg-[radial-gradient(circle_at_35%_25%,#e8f4ff_0%,#b3cbe6_40%,#7a9cc2_80%,#4a6c91_100%)]'

// Robot colors per agent
const ROBOT_COLORS: Record<AgentId, { body: string; bodyActive: string; eye: string; antenna: string }> = {
  host: { body: '#6366F1', bodyActive: '#818CF8', eye: '#A5B4FC', antenna: '#4F46E5' },
  options: { body: '#F59E0B', bodyActive: '#FBBF24', eye: '#FDE68A', antenna: '#D97706' },
  criteria: { body: '#10B981', bodyActive: '#34D399', eye: '#6EE7B7', antenna: '#059669' },
  result: { body: '#EF4444', bodyActive: '#F87171', eye: '#FCA5A5', antenna: '#DC2626' },
  plan_b: { body: '#8B5CF6', bodyActive: '#A78BFA', eye: '#C4B5FD', antenna: '#7C3AED' },
}

export function RobotIcon({ agentId, awake, isSpeaking }: { agentId: AgentId; awake: boolean; isSpeaking?: boolean }) {
  const c = ROBOT_COLORS[agentId]
  const bodyColor = awake ? c.bodyActive : c.body
  const dimBody = awake ? c.body : '#4B5563'

  // Choose the appropriate animation class
  const animClass = isSpeaking
    ? 'animate-robot-speak'
    : awake
      ? 'animate-robot-bounce'
      : 'animate-robot-sleep-float'

  return (
    <svg
      width="64"
      height="72"
      viewBox="0 0 32 36"
      className={cn('flex-shrink-0', animClass)}
      style={{ willChange: 'transform' }}
    >
      <defs>
        {/* Talking mouth animation */}
        {isSpeaking && (
          <style>{`
            @keyframes talk-mouth {
              0%, 100% { ry: 1.2; rx: 2.2; }
              25% { ry: 3; rx: 2.8; }
              50% { ry: 1.5; rx: 2; }
              75% { ry: 2.5; rx: 3; }
            }
            @keyframes talk-jaw {
              0%, 100% { transform: translateY(0); }
              25% { transform: translateY(0.8px); }
              50% { transform: translateY(0.2px); }
              75% { transform: translateY(1px); }
            }
          `}</style>
        )}
        {/* Sleeping Zzz float animation */}
        {!awake && (
          <style>{`
            @keyframes zzz1 {
              0% { transform: translate(0, 0) scale(0.6); opacity: 0; }
              15% { opacity: 0.8; }
              50% { transform: translate(5px, -10px) scale(1); opacity: 0.5; }
              100% { transform: translate(10px, -18px) scale(1.3); opacity: 0; }
            }
            @keyframes zzz2 {
              0% { transform: translate(0, 0) scale(0.5); opacity: 0; }
              15% { opacity: 0.7; }
              50% { transform: translate(7px, -12px) scale(0.9); opacity: 0.4; }
              100% { transform: translate(12px, -22px) scale(1.2); opacity: 0; }
            }
            @keyframes zzz3 {
              0% { transform: translate(0, 0) scale(0.4); opacity: 0; }
              15% { opacity: 0.6; }
              50% { transform: translate(4px, -8px) scale(0.8); opacity: 0.35; }
              100% { transform: translate(9px, -15px) scale(1.1); opacity: 0; }
            }
            @keyframes sleep-droop {
              0%, 100% { transform: translateY(0); }
              50% { transform: translateY(1.5px); }
            }
          `}</style>
        )}
        {/* Awake eye blink */}
        {awake && !isSpeaking && (
          <style>{`
            @keyframes blink {
              0%, 90%, 100% { transform: scaleY(1); }
              95% { transform: scaleY(0.05); }
            }
          `}</style>
        )}
      </defs>

      {/* Antenna */}
      <line x1="16" y1="6" x2="16" y2="1" stroke={awake ? c.antenna : '#6B7280'} strokeWidth="2" strokeLinecap="round" />
      <circle
        cx="16" cy="1" r={awake ? 2.5 : 2}
        fill={awake ? c.eye : '#9CA3AF'}
        className={awake ? 'animate-antenna-glow' : ''}
        style={awake ? { color: c.eye } : undefined}
      />
      {/* Antenna glow ring when active */}
      {awake && (
        <circle
          cx="16" cy="1" r="3.5"
          fill="none"
          stroke={c.eye}
          strokeWidth="0.5"
          opacity="0.4"
          className="animate-pulse"
        />
      )}

      {/* Head */}
      <rect x="6" y="6" width="20" height="14" rx="4" fill={bodyColor} stroke={dimBody} strokeWidth="1" />
      {/* Head shine */}
      <rect x="8" y="7" width="8" height="3" rx="1.5" fill="white" opacity="0.15" />

      {/* Eyes */}
      {awake ? (
        <>
          {/* Open eyes — with blink animation */}
          <g style={!isSpeaking ? { animation: 'blink 4s ease-in-out infinite', transformOrigin: '11px 13px' } : undefined}>
            <circle cx="11" cy="13" r="2.8" fill={c.eye} />
            <circle cx="11" cy="13" r="1.2" fill="#1F2937" />
            {/* Eye highlight - makes them look alive */}
            <circle cx="10" cy="12" r="0.6" fill="white" opacity="0.8" />
          </g>
          <g style={!isSpeaking ? { animation: 'blink 4s ease-in-out infinite 0.1s', transformOrigin: '21px 13px' } : undefined}>
            <circle cx="21" cy="13" r="2.8" fill={c.eye} />
            <circle cx="21" cy="13" r="1.2" fill="#1F2937" />
            <circle cx="20" cy="12" r="0.6" fill="white" opacity="0.8" />
          </g>

          {/* Mouth */}
          {isSpeaking ? (
            /* Talking mouth with jaw movement */
            <g style={{ animation: 'talk-jaw 0.3s ease-in-out infinite' }}>
              <ellipse
                cx="16" cy="17.5" rx="2.5" ry="2"
                fill="#1F2937"
                style={{ animation: 'talk-mouth 0.3s ease-in-out infinite' }}
              />
              {/* Tongue hint */}
              <ellipse cx="16" cy="18.5" rx="1.2" ry="0.6" fill="#EF4444" opacity="0.6" />
            </g>
          ) : (
            /* Happy smile with slight curve */
            <path d="M12.5,17 Q16,20 19.5,17" stroke="#1F2937" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          )}

          {/* Cheek blush when speaking */}
          {isSpeaking && (
            <>
              <circle cx="8.5" cy="15.5" r="1.8" fill="#F87171" opacity="0.2" />
              <circle cx="23.5" cy="15.5" r="1.8" fill="#F87171" opacity="0.2" />
            </>
          )}
        </>
      ) : (
        <>
          {/* Sleeping eyes — droopy closed with animation */}
          <g style={{ animation: 'sleep-droop 3s ease-in-out infinite' }}>
            {/* Closed eyelids */}
            <path d="M8.5,13 Q11,14.5 13.5,13" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M18.5,13 Q21,14.5 23.5,13" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            {/* Sleepy mouth */}
            <ellipse cx="16" cy="17" rx="1.5" ry="0.8" fill="none" stroke="#1F2937" strokeWidth="1" />
          </g>

          {/* Floating Zzz bubbles — staggered timing */}
          <g style={{ animation: 'zzz1 2.5s ease-in-out infinite' }}>
            <text x="24" y="8" fontSize="5.5" fill="#9CA3AF" fontWeight="bold" fontStyle="italic">z</text>
          </g>
          <g style={{ animation: 'zzz2 2.5s ease-in-out infinite 0.8s' }}>
            <text x="26" y="4" fontSize="4.5" fill="#9CA3AF" fontWeight="bold" fontStyle="italic">z</text>
          </g>
          <g style={{ animation: 'zzz3 2.5s ease-in-out infinite 1.6s' }}>
            <text x="28" y="1" fontSize="3.5" fill="#B0B8C4" fontWeight="bold" fontStyle="italic">z</text>
          </g>
        </>
      )}

      {/* Body */}
      <rect x="9" y="21" width="14" height="8" rx="2" fill={bodyColor} stroke={dimBody} strokeWidth="1" />
      {/* Body shine */}
      <rect x="11" y="22" width="5" height="2" rx="1" fill="white" opacity="0.12" />

      {/* Arms — wave when speaking */}
      <rect
        x="3" y="22" width="5" height="3" rx="1.5"
        fill={awake ? bodyColor : '#6B7280'}
        style={isSpeaking ? { animation: 'armWave 0.6s ease-in-out infinite alternate', transformOrigin: '8px 23.5px' } : undefined}
      />
      <rect
        x="24" y="22" width="5" height="3" rx="1.5"
        fill={awake ? bodyColor : '#6B7280'}
        style={isSpeaking ? { animation: 'armWave 0.6s ease-in-out infinite alternate-reverse', transformOrigin: '24px 23.5px' } : undefined}
      />

      {/* Feet */}
      <rect x="10" y="30" width="4" height="4" rx="1" fill={dimBody} />
      <rect x="18" y="30" width="4" height="4" rx="1" fill={dimBody} />
    </svg>
  )
}

export function AgentRow({ agentId, activeBulb, doneOn, isSpeaking }: AgentRowProps) {
  const getIsOn = (col: string) => {
    if (col === 'done') return doneOn
    return activeBulb === col
  }

  const isAwake = activeBulb === 'in_progress' || !!isSpeaking || doneOn

  return (
    <div className="contents">
      {/* Row Label with Robot */}
      <div className="flex items-center gap-2 justify-start pl-4">
        <div
          className="transition-transform duration-300 ease-out"
          style={{ transform: isAwake ? 'scale(1.25)' : 'scale(1)', transformOrigin: 'center center' }}
        >
          <RobotIcon agentId={agentId} awake={isAwake} isSpeaking={isSpeaking} />
        </div>
        <span className="text-xl font-bold italic tracking-wide text-gray-900 drop-shadow-sm whitespace-nowrap">
          {AGENT_LABELS[agentId]}
        </span>
      </div>

      {/* Nodes Array */}
      {columns.map((col) => {
        const isOn = getIsOn(col)
        const isPulsing = isOn && col === 'in_progress'

        return (
          <div key={col} className="flex items-center justify-center relative">
            <div
              className={cn(
                bulbBase,
                'transition-transform duration-300 ease-out',
                isOn ? bulbOn[col] : bulbOff,
                isPulsing && 'animate-pulse',
                isOn ? 'scale-105' : 'scale-95',
              )}
            >
              {/* Glass Reflection Highlight */}
              <div className="absolute top-1.5 left-2 w-3 h-2 bg-white/60 rounded-full blur-[1px] rotate-[-25deg]" />
            </div>
          </div>
        )
      })}

      {/* Empty right column for layout spacing to match Grid setup */}
      <div className="flex items-center justify-center"></div>
    </div>
  )
}

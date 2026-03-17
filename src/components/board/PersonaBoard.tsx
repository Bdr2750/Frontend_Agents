import { useBoardStore } from '../../stores/boardStore'
import { cn } from '../../lib/cn'
import { User, Briefcase, GraduationCap } from 'lucide-react'

export function PersonaBoard() {
    const board = useBoardStore((s) => s.board)

    // Find the latest translate_need task
    const translateTask = board
        ? [...board.tasks].reverse().find(t => t.type === 'translate_need' && t.status === 'done')
        : null

    let activePersona = 'none'
    let probabilities = {
        grandmother: 0,
        student: 0,
        businessman: 0,
    }

    if (translateTask && translateTask.output_data?.persona) {
        const rawProbs = (translateTask.output_data.persona as any).probabilities || {}

        // Normalize keys just in case
        const g = Number(rawProbs['Grandmother'] || rawProbs['grandmother'] || 0)
        const s = Number(rawProbs['Student'] || rawProbs['student'] || 0)
        const b = Number(rawProbs['Businessman'] || rawProbs['businessman'] || 0)

        const total = g + s + b
        if (total > 0) {
            probabilities = {
                grandmother: Math.round((g / total) * 100),
                student: Math.round((s / total) * 100),
                businessman: Math.round((b / total) * 100),
            }

            // Select the one with highest probability
            const maxVal = Math.max(probabilities.grandmother, probabilities.student, probabilities.businessman)
            if (maxVal === probabilities.grandmother) activePersona = 'grandmother'
            else if (maxVal === probabilities.student) activePersona = 'student'
            else if (maxVal === probabilities.businessman) activePersona = 'businessman'
        }
    }
    const personas = [
        { id: 'grandmother', label: 'Grandmother', icon: User },
        { id: 'student', label: 'Student', icon: GraduationCap },
        { id: 'businessman', label: 'Businessman', icon: Briefcase },
    ]

    return (
        <div className="flex flex-col items-center justify-center w-[380px]">
            <div className="relative bg-[#E6E6E6] rounded-[32px] border-2 border-indigo-500/80 w-full overflow-hidden shadow-xl drop-shadow-2xl">
                <div className="absolute top-4 left-5 px-5 py-2 bg-[#E0E7FF] border border-indigo-400 shadow-md text-indigo-900 font-bold italic z-10 text-lg rounded-lg">
                    Active Persona
                </div>

                <div className="pt-16 px-6 pb-8 flex flex-col gap-4">
                    {personas.map(p => {
                        const Icon = p.icon
                        const isActive = activePersona === p.id
                        return (
                            <div
                                key={p.id}
                                className={cn(
                                    "flex items-center gap-4 p-3 rounded-2xl border-2 transition-all duration-500 shadow-sm",
                                    isActive
                                        ? "bg-white border-indigo-500 opacity-100 scale-105 shadow-md"
                                        : "bg-gray-100/50 border-gray-300 opacity-40 grayscale hover:opacity-60"
                                )}
                            >
                                <div className={cn(
                                    "p-3 rounded-full shadow-inner",
                                    isActive ? "bg-indigo-100 text-indigo-600" : "bg-gray-200 text-gray-500"
                                )}>
                                    <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                                </div>
                                <div className="flex flex-col flex-1">
                                    <span className={cn(
                                        "font-bold italic tracking-wide text-lg drop-shadow-sm",
                                        isActive ? "text-indigo-900" : "text-gray-500"
                                    )}>
                                        {p.label}
                                    </span>
                                    {translateTask && (
                                        <div className="flex items-center gap-2 mt-1">
                                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className={cn("h-full transition-all duration-700", isActive ? "bg-indigo-500" : "bg-gray-400")}
                                                    style={{ width: `${probabilities[p.id as keyof typeof probabilities]}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-semibold text-gray-500 w-8 text-right">
                                                {probabilities[p.id as keyof typeof probabilities]}%
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

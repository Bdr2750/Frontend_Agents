import { motion } from 'framer-motion'

export interface BoltEffects {
    optionsToAnd: boolean
    criteriaToAnd: boolean
    andToResult: boolean
}

interface BoardConnectionsProps {
    boltEffects?: BoltEffects
    onBoltComplete?: (bolt: keyof BoltEffects) => void
}

// Wire paths
const PATHS = {
    optionsToAnd: 'M 457 151 L 500 151 L 500 188 L 530 188',
    criteriaToAnd: 'M 457 245 L 500 245 L 500 208 L 530 208',
    andToResult: 'M 580 198 L 595 198 L 595 178 L 615 178 L 615 380 L 277 380 L 277 339',
}

function LightningBolt({
    path,
    duration,
    persist = false,
    onComplete,
}: {
    path: string
    duration: number
    persist?: boolean
    onComplete?: () => void
}) {
    const glowOpacity = persist
        ? { opacity: [0.8, 1, 1] }
        : { opacity: [0.8, 1, 1, 0] }
    const coreOpacity = persist
        ? { opacity: [1, 1, 1] }
        : { opacity: [1, 1, 1, 0] }
    const opacityTimes = persist ? [0, 0.5, 1] : [0, 0.3, 0.7, 1]

    return (
        <>
            {/* Outer glow layer */}
            <motion.path
                d={path}
                fill="none"
                stroke="#FFD700"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                filter="url(#boltGlow)"
                initial={{ pathLength: 0, opacity: 0.8 }}
                animate={{ pathLength: 1, ...glowOpacity }}
                transition={{
                    pathLength: { duration, ease: 'easeInOut' },
                    opacity: { duration: persist ? duration : duration * 1.3, times: opacityTimes },
                }}
                onAnimationComplete={onComplete}
            />
            {/* Bright core */}
            <motion.path
                d={path}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 1 }}
                animate={{ pathLength: 1, ...coreOpacity }}
                transition={{
                    pathLength: { duration, ease: 'easeInOut' },
                    opacity: { duration: persist ? duration : duration * 1.3, times: opacityTimes },
                }}
            />
        </>
    )
}

export function BoardConnections({ boltEffects, onBoltComplete }: BoardConnectionsProps) {
    const bolts = boltEffects ?? { optionsToAnd: false, criteriaToAnd: false, andToResult: false }

    return (
        <svg className="absolute inset-0 pointer-events-none w-full h-full z-0">
            <defs>
                <filter id="shadow">
                    <feDropShadow dx="1" dy="2" stdDeviation="2" floodOpacity="0.3" />
                </filter>
                <filter id="boltGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                    </feMerge>
                </filter>
            </defs>

            {/* Line Options/Done to AND gate */}
            <path d={PATHS.optionsToAnd} fill="none" stroke="#000" strokeWidth="3" filter="url(#shadow)" />

            {/* Line Criteria/Done to AND gate */}
            <path d={PATHS.criteriaToAnd} fill="none" stroke="#000" strokeWidth="3" filter="url(#shadow)" />

            {/* AND Gate Box Triangle (Custom D-shape) */}
            <path d="M 530 178 L 555 178 Q 580 178 580 198 Q 580 218 555 218 L 530 218 Z" fill="#E6F4EA" stroke="#000" strokeWidth="2" filter="url(#shadow)" />
            <text x="536" y="202" fontSize="12" fontStyle="italic" fontWeight="bold" fill="#333">AND</text>

            {/* Single Continuous Black Wire: AND gate -> Node 1 -> Node 2 -> Target Sphere */}
            <path
                d={PATHS.andToResult}
                fill="none"
                stroke="#000"
                strokeWidth="3"
                strokeLinecap="square"
                strokeLinejoin="miter"
                filter="url(#shadow)"
            />

            {/* Green Node 1 */}
            <rect x="605" y="168" width="20" height="20" fill="#E6F4EA" stroke="#B80000" strokeWidth="2" filter="url(#shadow)" />
            <rect x="607" y="170" width="16" height="16" fill="#C1F0D0" />

            {/* Green Node 2 (Shifted to bottom) */}
            <rect x="605" y="370" width="20" height="20" fill="#E6F4EA" stroke="#B80000" strokeWidth="2" filter="url(#shadow)" />
            <rect x="607" y="372" width="16" height="16" fill="#C1F0D0" />

            {/* Left Green Node (Results Alarm connector) */}
            <rect x="267" y="370" width="20" height="20" fill="#E6F4EA" stroke="#B80000" strokeWidth="2" filter="url(#shadow)" />
            <rect x="269" y="372" width="16" height="16" fill="#C1F0D0" />

            {/* === Lightning Bolt Animations === */}

            {bolts.optionsToAnd && (
                <LightningBolt path={PATHS.optionsToAnd} duration={0.6} persist />
            )}

            {bolts.criteriaToAnd && (
                <LightningBolt path={PATHS.criteriaToAnd} duration={0.6} persist />
            )}

            {bolts.andToResult && (
                <LightningBolt
                    path={PATHS.andToResult}
                    duration={1.2}
                    onComplete={() => onBoltComplete?.('andToResult')}
                />
            )}
        </svg>
    )
}

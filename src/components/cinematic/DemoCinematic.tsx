import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles } from 'lucide-react'
import { cn } from '../../lib/cn'

interface DemoCinematicProps {
    onComplete: () => void
    onClose: () => void
    persona: 'grandmother' | 'student' | 'businessman'
}

export function DemoCinematic({ onComplete, onClose, persona }: DemoCinematicProps) {
    const [step, setStep] = useState(0)
    const onCompleteRef = useRef(onComplete)
    onCompleteRef.current = onComplete

    // Step 0: Fade in landscape
    // Step 1: Smoke appears
    // Step 2: Text in smoke appears + grandma speaks (voice-driven → step 3)
    // Step 3: Agents say "Hold on" + male voice (voice-driven → step 4)
    // Step 4: Agents light up + walk to house + door opens
    // Step 5: Finish and close -> trigger backend

    useEffect(() => {
        let mounted = true
        const sequence = async () => {
            await new Promise((r) => setTimeout(r, 1000))
            if (!mounted) return
            setStep(1) // Smoke
            await new Promise((r) => setTimeout(r, 800))
            if (!mounted) return
            setStep(2) // Text + grandma voice (step 3 triggered by voice onend)
        }
        sequence()
        return () => { mounted = false }
    }, [])

    // When step 4 is reached (agents walk to house), wait then show spinner
    useEffect(() => {
        if (step !== 4) return
        const timer = setTimeout(() => setStep(5), 4000)
        return () => clearTimeout(timer)
    }, [step])

    // When step 5 (spinner), wait 3s then close cinematic
    useEffect(() => {
        if (step !== 5) return
        const timer = setTimeout(() => onCompleteRef.current(), 3000)
        return () => clearTimeout(timer)
    }, [step])

    // Grandma voice — when she finishes speaking, immediately go to step 3
    useEffect(() => {
        if (step !== 2) return
        let moved = false
        const advance = () => { if (!moved) { moved = true; setStep(3) } }

        // Fallback: always advance after 5s even if voice fails
        const fallback = setTimeout(advance, 5000)

        if (!('speechSynthesis' in window)) { return () => clearTimeout(fallback) }

        const speak = () => {
            let speechText = "I wish I could see my grandkids in New York..."
            if (persona === 'student') speechText = "I wish I could see my friend for the capstone project in Miami..."
            if (persona === 'businessman') speechText = "I need to get to Indianapolis for this meeting..."

            const utterance = new SpeechSynthesisUtterance(speechText)
            utterance.rate = persona === 'grandmother' ? 0.85 : 0.95
            utterance.pitch = persona === 'businessman' ? 0.9 : 0.8
            utterance.volume = 0.9
            const googleVoice = window.speechSynthesis.getVoices().find((v) => {
                if (persona === 'businessman') {
                    return v.name.includes('Google UK English Male') || v.name.includes('Google US English Male') || v.name.includes('Male')
                }
                return v.name.includes('Google UK English Female') || v.name.includes('Google US English') || v.name.includes('Female')
            })
            if (googleVoice) utterance.voice = googleVoice
            utterance.onend = advance
            utterance.onerror = advance
            // Small delay after cancel to prevent Chrome from dropping the utterance
            window.speechSynthesis.cancel()
            setTimeout(() => window.speechSynthesis.speak(utterance), 100)
        }

        const voices = window.speechSynthesis.getVoices()
        if (voices.length > 0) {
            speak()
        } else {
            const onReady = () => { speak(); window.speechSynthesis.removeEventListener('voiceschanged', onReady) }
            window.speechSynthesis.addEventListener('voiceschanged', onReady)
        }

        return () => { clearTimeout(fallback); window.speechSynthesis.cancel() }
    }, [step])

    // Agent voice — when he finishes speaking, immediately go to step 4 (walk to house)
    useEffect(() => {
        if (step !== 3) return
        let moved = false
        const advance = () => { if (!moved) { moved = true; setStep(4) } }

        // Fallback: always advance after 4s even if voice fails
        const fallback = setTimeout(advance, 4000)

        if (!('speechSynthesis' in window)) { return () => clearTimeout(fallback) }

        const speak = () => {
            const utterance = new SpeechSynthesisUtterance(
                "Of course! We can help you with that!"
            )
            utterance.rate = 1.0
            utterance.pitch = 0.9
            utterance.volume = 0.9
            const maleVoice = window.speechSynthesis.getVoices().find((v) =>
                v.name.includes('Google UK English Male')
            )
            if (maleVoice) utterance.voice = maleVoice
            utterance.onend = advance
            utterance.onerror = advance
            // Small delay after cancel to prevent Chrome from dropping the utterance
            window.speechSynthesis.cancel()
            setTimeout(() => window.speechSynthesis.speak(utterance), 100)
        }

        const voices = window.speechSynthesis.getVoices()
        if (voices.length > 0) {
            speak()
        } else {
            const onReady = () => { speak(); window.speechSynthesis.removeEventListener('voiceschanged', onReady) }
            window.speechSynthesis.addEventListener('voiceschanged', onReady)
        }

        return () => { clearTimeout(fallback); window.speechSynthesis.cancel() }
    }, [step])
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#0C0A1D]"
        >
            <button
                onClick={onClose}
                className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors z-[60]"
            >
                Close
            </button>

            {/* Sunset Sky Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#1B0A3C] via-[#C94C4C] to-[#F4A460] opacity-90" />
            {/* Extra warm glow at horizon */}
            <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-[#FF6B35]/40 via-[#FFA552]/20 to-transparent" />

            <motion.div
                className="absolute bottom-0 w-[1200px] h-[800px] aspect-video"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
            >
                <svg viewBox="0 0 1200 800" className="w-full h-full drop-shadow-2xl">
                    <defs>
                        {/* Gradients */}
                        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#FF6B35" />
                            <stop offset="40%" stopColor="#FFB347" />
                            <stop offset="70%" stopColor="#FFD700" />
                            <stop offset="100%" stopColor="#FFFACD" />
                        </linearGradient>
                        <linearGradient id="hillBackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#8B4513" />
                            <stop offset="100%" stopColor="#5D3A1A" />
                        </linearGradient>
                        <linearGradient id="hillFrontGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#6B3A2A" />
                            <stop offset="100%" stopColor="#3E2418" />
                        </linearGradient>
                        <linearGradient id="grassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#3A6B22" />
                            <stop offset="100%" stopColor="#1A3510" />
                        </linearGradient>
                        <radialGradient id="sunGrad" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#FFF8DC" stopOpacity="1" />
                            <stop offset="20%" stopColor="#FFD700" stopOpacity="0.9" />
                            <stop offset="50%" stopColor="#FF8C00" stopOpacity="0.5" />
                            <stop offset="100%" stopColor="#FF4500" stopOpacity="0" />
                        </radialGradient>
                        {/* Sun haze */}
                        <radialGradient id="sunHaze" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#FFD700" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#FF4500" stopOpacity="0" />
                        </radialGradient>
                        {/* Glow filters */}
                        <filter id="glow" x="-10%" y="-10%" width="120%" height="120%">
                            <feGaussianBlur stdDeviation="6" result="blur" />
                            <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                        <filter id="magicGlow" x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="14" result="blur1" />
                            <feComposite in="SourceGraphic" in2="blur1" operator="over" />
                        </filter>
                        {/* Strong agent activation glow */}
                        <filter id="agentActivate" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="20" result="blur2" />
                            <feComposite in="SourceGraphic" in2="blur2" operator="over" />
                        </filter>
                        <filter id="sunGlow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="30" result="sunblur" />
                            <feComposite in="SourceGraphic" in2="sunblur" operator="over" />
                        </filter>
                    </defs>

                    {/* Warm Sky rect - sunset */}
                    <rect x="0" y="0" width="1200" height="800" fill="url(#skyGrad)" />

                    {/* Large Sun with haze */}
                    <circle cx="600" cy="380" r="200" fill="url(#sunHaze)" />
                    <circle cx="600" cy="380" r="120" fill="url(#sunGrad)" filter="url(#sunGlow)" />

                    {/* === WIND STREAKS IN THE SKY (reduced for performance) === */}
                    {[0, 2, 5, 8, 11].map((i) => {
                        const y = 50 + i * 30 + (i % 3) * 15
                        const w = 120 + (i % 4) * 50
                        return (
                            <motion.line
                                key={`wind-${i}`}
                                x1={-w}
                                y1={y}
                                x2={0}
                                y2={y + (i % 2 === 0 ? 8 : -6)}
                                stroke={`rgba(255,255,255,${0.25 + (i % 3) * 0.1})`}
                                strokeWidth={2 + (i % 3)}
                                strokeLinecap="round"
                                animate={{
                                    x1: [-w, 1200 + w],
                                    x2: [0, 1200 + w * 2],
                                }}
                                transition={{
                                    duration: 4 + i * 0.8,
                                    repeat: Infinity,
                                    delay: i * 0.7,
                                    ease: 'linear',
                                }}
                            />
                        )
                    })}
                    {/* Wispy cloud streaks (reduced for performance) */}
                    {[0, 3, 5].map((i) => {
                        const y = 80 + i * 55
                        return (
                            <motion.path
                                key={`wisp-${i}`}
                                d={`M0,${y} Q${80 + i * 25},${y - 20} ${180 + i * 35},${y} T${360 + i * 50},${y}`}
                                fill="none"
                                stroke={`rgba(255,255,255,${0.2 + (i % 3) * 0.08})`}
                                strokeWidth={2.5 + i * 0.5}
                                strokeLinecap="round"
                                animate={{
                                    x: [-400, 1400],
                                }}
                                transition={{
                                    duration: 8 + i * 2,
                                    repeat: Infinity,
                                    delay: i * 1.5,
                                    ease: 'linear',
                                }}
                            />
                        )
                    })}

                    {/* Distant Hills */}
                    <path d="M0,500 Q150,400 300,500 T600,450 T900,500 T1200,450 L1200,800 L0,800 Z" fill="url(#hillBackGrad)" opacity="0.7" />
                    <path d="M-100,600 Q200,450 450,550 T800,500 T1300,650 L1300,800 L-100,800 Z" fill="url(#hillFrontGrad)" opacity="0.85" />

                    {/* Valley Grass / Foreground */}
                    <path d="M-50,650 Q300,550 600,650 T1250,600 L1250,800 L-50,800 Z" fill="url(#grassGrad)" />



                    {/* House Base — shifted right */}
                    <path d="M650,650 L950,650 L950,450 L650,450 Z" fill="#3D302A" />
                    {/* House Roof */}
                    <path d="M620,450 L800,320 L980,450 Z" fill="#6B2D31" />
                    {/* Chimney */}
                    <path d="M880,400 L880,300 L910,300 L910,430 Z" fill="#4A342D" />
                    <path d="M875,300 L915,300 L915,310 L875,310 Z" fill="#2D1F1A" />
                    {/* Door — animates open at step 4 */}
                    <motion.path
                        d="M760,650 L840,650 L840,530 Q800,510 760,530 Z"
                        fill="#1A110C"
                        style={{ transformOrigin: '760px 590px' }}
                        animate={step >= 4 ? { scaleX: 0.15, x: -5 } : { scaleX: 1, x: 0 }}
                        transition={{ duration: 1.2, ease: 'easeInOut' }}
                    />
                    {/* Warm light inside when door opens */}
                    <AnimatePresence>
                        {step >= 4 && (
                            <motion.rect
                                x="762" y="530" width="76" height="120"
                                fill="#FFD166"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: [0.6, 0.8, 0.6] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                filter="url(#glow)"
                            />
                        )}
                    </AnimatePresence>
                    {/* Windows */}
                    <rect x="680" y="520" width="50" height="60" fill="#FFD166" rx="4" filter="url(#glow)" />
                    <rect x="870" y="520" width="50" height="60" fill="#FFD166" rx="4" filter="url(#glow)" />

                    {/* Window Frames */}
                    <path d="M705,520 L705,580 M680,550 L730,550" stroke="#3D302A" strokeWidth="4" />
                    <path d="M895,520 L895,580 M870,550 L920,550" stroke="#3D302A" strokeWidth="4" />

                    {/* Grandma silhouette in window */}
                    <circle cx="705" cy="550" r="18" fill="#5A3A31" opacity="0.7" />

                    {/* === 5 ROBOT AGENTS (same style as board) === */}
                    <motion.g
                        animate={step >= 4 ? { x: 450, y: -50, scale: 0.6, opacity: 0 } : { x: 0, y: 0, scale: 1, opacity: 1 }}
                        transition={{ duration: 3, ease: 'easeInOut' }}
                    >
                        {/* Host (big, center) */}
                        {(() => {
                            const robots = [
                                { tx: 140, ty: 470, sc: 4.0, body: '#4F46E5', bodyActive: '#818CF8', eye: '#A5B4FC', antenna: '#6366F1' },
                                { tx: 50, ty: 560, sc: 2.5, body: '#D97706', bodyActive: '#FBBF24', eye: '#FDE68A', antenna: '#F59E0B' },
                                { tx: 110, ty: 580, sc: 2.5, body: '#059669', bodyActive: '#34D399', eye: '#6EE7B7', antenna: '#10B981' },
                                { tx: 185, ty: 580, sc: 2.5, body: '#DC2626', bodyActive: '#F87171', eye: '#FCA5A5', antenna: '#EF4444' },
                                { tx: 250, ty: 560, sc: 2.5, body: '#7C3AED', bodyActive: '#A78BFA', eye: '#C4B5FD', antenna: '#8B5CF6' },
                            ]
                            const awake = step >= 4
                            return robots.map((r, i) => {
                                const bc = awake ? r.bodyActive : r.body
                                const dim = awake ? r.body : '#4B5563'
                                return (
                                    <g key={i} transform={`translate(${r.tx}, ${r.ty}) scale(${r.sc})`}>
                                        <motion.g
                                            animate={awake ? { y: [0, -4, 0] } : { rotate: [0, -1.5, 0, 1.5, 0] }}
                                            transition={awake
                                                ? { duration: 1.5 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }
                                                : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
                                            }
                                        >
                                            {/* Antenna */}
                                            <line x1="16" y1="6" x2="16" y2="0" stroke={awake ? r.antenna : '#6B7280'} strokeWidth="2" strokeLinecap="round" />
                                            <circle cx="16" cy="0" r="2.5" fill={awake ? r.eye : '#9CA3AF'} />

                                            {/* Head */}
                                            <rect x="6" y="6" width="20" height="14" rx="4" fill={bc} stroke={dim} strokeWidth="1" />

                                            {/* Eyes */}
                                            {awake ? (
                                                <>
                                                    <circle cx="11" cy="13" r="2.5" fill={r.eye} />
                                                    <circle cx="21" cy="13" r="2.5" fill={r.eye} />
                                                    <circle cx="11" cy="13" r="1" fill="#1F2937" />
                                                    <circle cx="21" cy="13" r="1" fill="#1F2937" />
                                                    {/* Mouth — smile */}
                                                    <path d="M13,17 Q16,19.5 19,17" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" fill="none" />
                                                </>
                                            ) : (
                                                <>
                                                    <line x1="8.5" y1="13" x2="13.5" y2="13" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" />
                                                    <line x1="18.5" y1="13" x2="23.5" y2="13" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" />
                                                    {/* Mouth — neutral */}
                                                    <line x1="13" y1="17" x2="19" y2="17" stroke="#1F2937" strokeWidth="1.2" strokeLinecap="round" />
                                                    {i === 0 && <text x="27" y="8" fontSize="5" fill="#9CA3AF" fontWeight="bold" opacity="0.6">z</text>}
                                                </>
                                            )}

                                            {/* Body */}
                                            <rect x="9" y="21" width="14" height="8" rx="2" fill={bc} stroke={dim} strokeWidth="1" />

                                            {/* Arms */}
                                            <rect x="3" y="22" width="5" height="3" rx="1.5" fill={awake ? bc : '#6B7280'} />
                                            <rect x="24" y="22" width="5" height="3" rx="1.5" fill={awake ? bc : '#6B7280'} />

                                            {/* Feet */}
                                            <rect x="10" y="30" width="4" height="4" rx="1" fill={dim} />
                                            <rect x="18" y="30" width="4" height="4" rx="1" fill={dim} />
                                        </motion.g>
                                    </g>
                                )
                            })
                        })()}
                    </motion.g>
                </svg>

                {/* === AGENT SPEECH BUBBLE (HTML overlay, same style as grandma) === */}
                <AnimatePresence>
                    {step >= 3 && step < 5 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            className="absolute pointer-events-none"
                            style={{ bottom: '52%', left: '8%' }}
                        >
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                className="bg-white/80 backdrop-blur-sm px-8 py-5 rounded-3xl shadow-lg border border-white/50"
                            >
                                <p className="text-lg font-bold italic text-gray-800 font-serif">
                                    "Of course! We can help you with that!"
                                </p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* === SMOKE ANIMATION (HTML overlay, outside SVG) === */}
                <AnimatePresence>
                    {step >= 1 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1 }}
                            className="absolute pointer-events-none"
                            style={{ top: '35%', left: '73%' }}
                        >
                            {[...Array(3)].map((_, i) => (
                                <motion.div
                                    key={`smoke-${i}`}
                                    className="absolute rounded-full bg-gray-300/60"
                                    style={{
                                        width: `${12 + i * 3}px`,
                                        height: `${12 + i * 3}px`,
                                        transformOrigin: 'center center',
                                    }}
                                    initial={{ scale: 0, opacity: 0, x: 0, y: 0 }}
                                    animate={{
                                        scale: [0, 4 + i, 7 + i * 2],
                                        y: [0, -80 - i * 20, -160 - i * 30],
                                        x: [0, 10 + i * 8, 30 + i * 12],
                                        opacity: [0, 0.5, 0]
                                    }}
                                    transition={{
                                        duration: 4,
                                        repeat: Infinity,
                                        delay: i * 0.6,
                                        ease: 'easeOut'
                                    }}
                                />
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* === TEXT BUBBLE (HTML overlay, outside SVG) === */}
                <AnimatePresence>
                    {step >= 2 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            className="absolute pointer-events-none"
                            style={{ top: '12%', right: '10%' }}
                        >
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                className="bg-white/80 backdrop-blur-sm px-8 py-5 rounded-3xl shadow-lg border border-white/50"
                            >
                                <p className="text-lg font-bold italic text-gray-800 font-serif">
                                    {persona === 'grandmother' && <>"I wish I could see my grandkids in<br />New York..."</>}
                                    {persona === 'student' && <>"I wish I could see my friends for the capstone project in<br />Miami..."</>}
                                    {persona === 'businessman' && <>"I need to get to Indianapolis for<br />this meeting..."</>}
                                </p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Loading transition at the end */}
                <AnimatePresence>
                    {step >= 5 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5 }}
                            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
                        >
                            <motion.div
                                className="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-500"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            />
                            <motion.p
                                className="mt-4 text-lg font-semibold text-white drop-shadow-lg"
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                Initializing agents...
                            </motion.p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </motion.div >
    )
}

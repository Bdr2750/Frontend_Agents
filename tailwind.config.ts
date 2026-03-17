import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'robot-bounce': 'robotBounce 1.2s ease-in-out infinite',
        'robot-breathe': 'robotBreathe 4s ease-in-out infinite',
        'robot-speak': 'robotSpeak 0.8s ease-in-out infinite',
        'robot-sleep-float': 'robotSleepFloat 5s ease-in-out infinite',
        'zzz-float': 'zzzFloat 2.5s ease-in-out infinite',
        'eye-blink': 'eyeBlink 4s ease-in-out infinite',
        'arm-wave': 'armWave 0.6s ease-in-out infinite alternate',
        'antenna-glow': 'antennaGlow 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        robotBounce: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '25%': { transform: 'translateY(-4px) rotate(-1.5deg)' },
          '50%': { transform: 'translateY(-6px) rotate(0deg)' },
          '75%': { transform: 'translateY(-4px) rotate(1.5deg)' },
        },
        robotBreathe: {
          '0%, 100%': { transform: 'scale(1) translateY(0) rotate(0deg)' },
          '30%': { transform: 'scale(1.02) translateY(-1px) rotate(-1deg)' },
          '60%': { transform: 'scale(1.02) translateY(-1px) rotate(1deg)' },
        },
        robotSpeak: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '15%': { transform: 'translateY(-1px) rotate(-0.5deg)' },
          '30%': { transform: 'translateY(0) rotate(0.3deg)' },
          '50%': { transform: 'translateY(-1.5px) rotate(-0.3deg)' },
          '70%': { transform: 'translateY(-0.5px) rotate(0.5deg)' },
          '85%': { transform: 'translateY(-1px) rotate(-0.3deg)' },
        },
        robotSleepFloat: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg) scale(1)' },
          '25%': { transform: 'translateY(2px) rotate(-2deg) scale(0.98)' },
          '50%': { transform: 'translateY(3px) rotate(0deg) scale(0.97)' },
          '75%': { transform: 'translateY(2px) rotate(2deg) scale(0.98)' },
        },
        zzzFloat: {
          '0%': { transform: 'translateY(0) translateX(0) scale(0.8)', opacity: '0' },
          '20%': { opacity: '0.7' },
          '50%': { transform: 'translateY(-8px) translateX(4px) scale(1)', opacity: '0.5' },
          '100%': { transform: 'translateY(-16px) translateX(8px) scale(1.2)', opacity: '0' },
        },
        eyeBlink: {
          '0%, 42%, 44%, 100%': { transform: 'scaleY(1)' },
          '43%': { transform: 'scaleY(0.1)' },
        },
        armWave: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(-12deg)' },
        },
        antennaGlow: {
          '0%, 100%': { filter: 'brightness(1) drop-shadow(0 0 2px currentColor)' },
          '50%': { filter: 'brightness(1.5) drop-shadow(0 0 6px currentColor)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config

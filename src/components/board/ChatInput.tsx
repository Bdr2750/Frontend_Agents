import { useState, useCallback } from 'react'
import { Send } from 'lucide-react'
import { cn } from '../../lib/cn'

export function ChatInput() {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const handleSend = useCallback(async () => {
    const text = message.trim()
    if (!text || sending) return

    setSending(true)
    try {
      await fetch('https://backend-agent-2tob.onrender.com/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      })
      setMessage('')
    } catch {
      // ignore
    } finally {
      setSending(false)
    }
  }, [message, sending])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex items-center gap-2 w-full">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Express what you need..."
        disabled={sending}
        className={cn(
          'flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700',
          'placeholder:text-gray-400 focus:border-gray-400 focus:outline-none',
          sending && 'opacity-50',
        )}
      />
      <button
        onClick={handleSend}
        disabled={!message.trim() || sending}
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
          message.trim() && !sending
            ? 'bg-gray-800 text-white hover:bg-gray-700'
            : 'bg-gray-100 text-gray-300',
        )}
      >
        <Send size={16} />
      </button>
    </div>
  )
}

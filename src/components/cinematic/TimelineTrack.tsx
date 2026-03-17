import { useEffect, useRef } from 'react'
import { useBoardStore } from '../../stores/boardStore'
import { EventCard } from './EventCard'

export function TimelineTrack() {
  const events = useBoardStore((s) => s.events)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [events.length])

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <p className="text-sm">No activity yet.</p>
        <p className="text-xs mt-1">Launch a scenario to begin.</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {events.map((event, i) => (
        <EventCard key={event.id} event={event} index={i} />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}

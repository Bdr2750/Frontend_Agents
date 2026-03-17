import { useEffect, useRef, useCallback } from 'react'
import { useBoardStore } from '../stores/boardStore'
import type { WSMessage } from '../types/ws'
import type { CoordinationBoard, BoardEvent, AgentId, AgentState } from '../types/board'

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { setBoard, addEvent, updateAgentState, setConnected, reset } = useBoardStore()

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/ws`
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => {
      setConnected(true)
      // Reset everything on fresh connection (page refresh)
      reset()
      fetch('/api/board/reset', { method: 'POST' }).catch(() => {})
    }

    ws.onclose = () => {
      setConnected(false)
      reconnectTimer.current = setTimeout(connect, 2000)
    }

    ws.onerror = () => {
      ws.close()
    }

    ws.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data)
        switch (msg.type) {
          case 'board_full':
            setBoard(msg.payload as unknown as CoordinationBoard)
            break
          case 'agent_state': {
            const p = msg.payload as { agent_id: AgentId; state: AgentState; task_id?: string | null; thought?: string | null }
            updateAgentState(p.agent_id, p.state, p.task_id, p.thought)
            break
          }
          case 'event':
            addEvent(msg.payload as unknown as BoardEvent)
            break
        }
      } catch (e) {
        console.error('WS message parse error:', e)
      }
    }
  }, [setBoard, addEvent, updateAgentState, setConnected, reset])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  return wsRef
}

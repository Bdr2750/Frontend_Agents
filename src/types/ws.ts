export type WSMessageType = 'board_full' | 'agent_state' | 'event' | 'scenario_started' | 'error'

export interface WSMessage {
  type: WSMessageType
  payload: Record<string, unknown>
  timestamp: string
}

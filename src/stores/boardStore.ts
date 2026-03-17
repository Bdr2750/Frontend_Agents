import { create } from 'zustand'
import type { CoordinationBoard, BoardEvent, AgentId, AgentState } from '../types/board'

interface BoardStore {
  board: CoordinationBoard | null
  events: BoardEvent[]
  connected: boolean
  activeTab: 'cinematic' | 'board'
  visualDone: Partial<Record<AgentId, boolean>>

  setBoard: (board: CoordinationBoard) => void
  addEvent: (event: BoardEvent) => void
  updateAgentState: (agentId: AgentId, state: AgentState, taskId?: string | null, thought?: string | null) => void
  setConnected: (connected: boolean) => void
  setActiveTab: (tab: 'cinematic' | 'board') => void
  setVisualDone: (agentId: AgentId, done: boolean) => void
  resultSpeechDone: boolean
  setResultSpeechDone: (done: boolean) => void
  reset: () => void
}

export const useBoardStore = create<BoardStore>((set) => ({
  board: null,
  events: [],
  connected: false,
  activeTab: 'cinematic',
  visualDone: {},

  setBoard: (board) =>
    set({
      board,
      events: board.event_log ?? [],
    }),

  addEvent: (event) =>
    set((s) => ({
      events: [...s.events, event],
    })),

  updateAgentState: (agentId, state, taskId, thought) =>
    set((s) => {
      if (!s.board) return s
      const agent = s.board.agents[agentId]
      if (!agent) return s
      return {
        board: {
          ...s.board,
          agents: {
            ...s.board.agents,
            [agentId]: {
              ...agent,
              state,
              current_task_id: taskId ?? null,
              last_thought: thought ?? agent.last_thought,
            },
          },
        },
      }
    }),

  setConnected: (connected) => set({ connected }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setVisualDone: (agentId, done) =>
    set((s) => ({
      visualDone: { ...s.visualDone, [agentId]: done },
    })),
  resultSpeechDone: false,
  setResultSpeechDone: (done) => set({ resultSpeechDone: done }),
  reset: () => set({ board: null, events: [], visualDone: {}, resultSpeechDone: false }),
}))

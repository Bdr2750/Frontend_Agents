export type TaskStatus = 'needed' | 'in_progress' | 'done' | 'cancelled'

export type AgentId = 'host' | 'options' | 'criteria' | 'result' | 'plan_b'

export type AgentState = 'idle' | 'observing' | 'thinking' | 'acting'

export interface Task {
  id: string
  type: string
  status: TaskStatus
  assigned_to: AgentId | null
  created_by: AgentId | null
  created_at: string
  started_at: string | null
  completed_at: string | null
  input_data: Record<string, unknown>
  output_data: Record<string, unknown>
  depends_on: string[]
  version: number
  cancelled_reason: string | null
  cleared: boolean
}

export interface AgentStatus {
  agent_id: AgentId
  state: AgentState
  current_task_id: string | null
  last_thought: string | null
  last_active: string | null
}

export interface BoardEvent {
  id: string
  timestamp: string
  agent_id: AgentId | null
  event_type: string
  title: string
  detail: string
  data: Record<string, unknown>
}

export interface CoordinationBoard {
  epoch: number
  scenario_id: string | null
  tasks: Task[]
  agents: Record<AgentId, AgentStatus>
  event_log: BoardEvent[]
  user_expression: string | null
  created_at: string
}

export const AGENT_LABELS: Record<AgentId, string> = {
  host: 'Host',
  options: 'Options',
  criteria: 'Criteria',
  result: 'Result',
  plan_b: 'Plan B',
}

export const AGENT_DESCRIPTIONS: Record<AgentId, string> = {
  host: 'Triage & Profiling',
  options: 'Option Generation',
  criteria: 'Weighted Scoring',
  result: 'Final Decision',
  plan_b: 'Disruption Handler',
}

export const ALL_AGENTS: AgentId[] = ['host', 'options', 'criteria', 'result', 'plan_b']

/** Agents shown on the Coordination Board (host excluded) */
export const BOARD_AGENTS: AgentId[] = ['options', 'criteria', 'result', 'plan_b']

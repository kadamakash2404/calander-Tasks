export interface Task {
  id: string
  title: string
  description: string
  /** ISO datetime string */
  startDate: string
  /** ISO datetime string */
  endDate: string
  allDay: boolean
  groupId: string | null
  /** Kanban column id */
  status: string
  /** Sort position within its Kanban column */
  order: number
  /** Optional per-task color override; empty string = inherit group color */
  color: string
  createdAt: string
  updatedAt: string
}

export interface Group {
  id: string
  name: string
  color: string
}

export interface Column {
  id: string
  name: string
  order: number
}

export const PALETTE = [
  '#4285F4',
  '#EA4335',
  '#FBBC04',
  '#34A853',
  '#FF6D01',
  '#46BDC6',
  '#7B61FF',
  '#F06292',
  '#795548',
  '#607D8B',
]

export const DEFAULT_TASK_COLOR = '#607D8B'

/** Sentinel id used in the hidden-groups filter for tasks with no group */
export const UNGROUPED = '__ungrouped__'

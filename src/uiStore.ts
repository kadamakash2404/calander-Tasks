import { create } from 'zustand'
import type { Task } from './types'

export type TaskDefaults = Partial<
  Pick<Task, 'startDate' | 'endDate' | 'allDay' | 'status' | 'groupId'>
>

interface UIState {
  /** null = closed; taskId set = edit mode; otherwise create mode with defaults */
  taskModal: { taskId?: string; defaults?: TaskDefaults } | null
  groupsPanelOpen: boolean
  openTaskModal: (opts?: { taskId?: string; defaults?: TaskDefaults }) => void
  closeTaskModal: () => void
  setGroupsPanelOpen: (open: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  taskModal: null,
  groupsPanelOpen: false,
  openTaskModal: (opts = {}) => set({ taskModal: opts }),
  closeTaskModal: () => set({ taskModal: null }),
  setGroupsPanelOpen: (open) => set({ groupsPanelOpen: open }),
}))

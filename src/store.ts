import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Task, Group, Column } from './types'
import { UNGROUPED, DEFAULT_TASK_COLOR } from './types'

const now = () => new Date().toISOString()
const uid = () => crypto.randomUUID()

export type NewTask = Omit<Task, 'id' | 'order' | 'createdAt' | 'updatedAt'>

interface StoreState {
  tasks: Task[]
  groups: Group[]
  columns: Column[]
  hiddenGroupIds: string[]

  addTask: (data: NewTask) => Task
  updateTask: (id: string, patch: Partial<Omit<Task, 'id' | 'createdAt'>>) => void
  deleteTask: (id: string) => void
  /** Move a task to a column at a given index, renumbering that column */
  moveTask: (id: string, status: string, index: number) => void

  addGroup: (name: string, color: string) => void
  updateGroup: (id: string, patch: Partial<Omit<Group, 'id'>>) => void
  /** reassignTo: group id to move the group's tasks to, or null to leave them ungrouped */
  deleteGroup: (id: string, reassignTo: string | null) => void
  toggleGroupHidden: (id: string) => void

  addColumn: (name: string) => void
  renameColumn: (id: string, name: string) => void
  moveColumn: (id: string, dir: -1 | 1) => void
  /** Deletes a column; its tasks move to the first remaining column */
  deleteColumn: (id: string) => void
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      tasks: [],
      groups: [
        { id: 'g-personal', name: 'Personal', color: '#4285F4' },
        { id: 'g-work', name: 'Work', color: '#34A853' },
      ],
      columns: [
        { id: 'todo', name: 'To Do', order: 0 },
        { id: 'in-progress', name: 'In Progress', order: 1 },
        { id: 'done', name: 'Done', order: 2 },
      ],
      hiddenGroupIds: [],

      addTask: (data) => {
        const maxOrder = Math.max(
          -1,
          ...get().tasks.filter((t) => t.status === data.status).map((t) => t.order),
        )
        const task: Task = {
          ...data,
          id: uid(),
          order: maxOrder + 1,
          createdAt: now(),
          updatedAt: now(),
        }
        set((s) => ({ tasks: [...s.tasks, task] }))
        return task
      },

      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: now() } : t,
          ),
        })),

      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      moveTask: (id, status, index) =>
        set((s) => {
          const task = s.tasks.find((t) => t.id === id)
          if (!task) return s
          const columnTasks = s.tasks
            .filter((t) => t.status === status && t.id !== id)
            .sort((a, b) => a.order - b.order)
          const clamped = Math.max(0, Math.min(index, columnTasks.length))
          columnTasks.splice(clamped, 0, task)
          const orderOf = new Map(columnTasks.map((t, i) => [t.id, i]))
          return {
            tasks: s.tasks.map((t) => {
              if (t.id === id)
                return { ...t, status, order: orderOf.get(id)!, updatedAt: now() }
              if (orderOf.has(t.id)) return { ...t, order: orderOf.get(t.id)! }
              return t
            }),
          }
        }),

      addGroup: (name, color) =>
        set((s) => ({ groups: [...s.groups, { id: uid(), name, color }] })),

      updateGroup: (id, patch) =>
        set((s) => ({
          groups: s.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
        })),

      deleteGroup: (id, reassignTo) =>
        set((s) => ({
          groups: s.groups.filter((g) => g.id !== id),
          hiddenGroupIds: s.hiddenGroupIds.filter((h) => h !== id),
          tasks: s.tasks.map((t) =>
            t.groupId === id ? { ...t, groupId: reassignTo, updatedAt: now() } : t,
          ),
        })),

      toggleGroupHidden: (id) =>
        set((s) => ({
          hiddenGroupIds: s.hiddenGroupIds.includes(id)
            ? s.hiddenGroupIds.filter((h) => h !== id)
            : [...s.hiddenGroupIds, id],
        })),

      addColumn: (name) =>
        set((s) => ({
          columns: [
            ...s.columns,
            { id: uid(), name, order: Math.max(-1, ...s.columns.map((c) => c.order)) + 1 },
          ],
        })),

      renameColumn: (id, name) =>
        set((s) => ({
          columns: s.columns.map((c) => (c.id === id ? { ...c, name } : c)),
        })),

      moveColumn: (id, dir) =>
        set((s) => {
          const cols = [...s.columns].sort((a, b) => a.order - b.order)
          const i = cols.findIndex((c) => c.id === id)
          const j = i + dir
          if (i === -1 || j < 0 || j >= cols.length) return s
          ;[cols[i], cols[j]] = [cols[j], cols[i]]
          return { columns: cols.map((c, idx) => ({ ...c, order: idx })) }
        }),

      deleteColumn: (id) =>
        set((s) => {
          if (s.columns.length <= 1) return s
          const remaining = s.columns
            .filter((c) => c.id !== id)
            .sort((a, b) => a.order - b.order)
            .map((c, idx) => ({ ...c, order: idx }))
          const fallback = remaining[0].id
          return {
            columns: remaining,
            tasks: s.tasks.map((t) =>
              t.status === id ? { ...t, status: fallback, updatedAt: now() } : t,
            ),
          }
        }),
    }),
    { name: 'taskcal-storage' },
  ),
)

export function isTaskVisible(task: Task, hiddenGroupIds: string[]): boolean {
  return task.groupId
    ? !hiddenGroupIds.includes(task.groupId)
    : !hiddenGroupIds.includes(UNGROUPED)
}

export function taskColor(task: Task, groups: Group[]): string {
  if (task.color) return task.color
  const group = groups.find((g) => g.id === task.groupId)
  return group?.color ?? DEFAULT_TASK_COLOR
}

export function sortedColumns(columns: Column[]): Column[] {
  return [...columns].sort((a, b) => a.order - b.order)
}

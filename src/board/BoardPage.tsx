import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { isTaskVisible, sortedColumns, taskColor, useStore } from '../store'
import { useUIStore } from '../uiStore'
import BoardColumn from './BoardColumn'
import { CardContent } from './Card'
import { PlusIcon } from './../components/Icons'
import type { Task } from '../types'

export default function BoardPage() {
  const { tasks, groups, columns, hiddenGroupIds, moveTask, addColumn } = useStore()
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [addingColumn, setAddingColumn] = useState(false)
  const [newColumnName, setNewColumnName] = useState('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  const cols = sortedColumns(columns)
  const visibleTasks = tasks.filter((t) => isTaskVisible(t, hiddenGroupIds))
  const columnTasks = (columnId: string) =>
    visibleTasks.filter((t) => t.status === columnId).sort((a, b) => a.order - b.order)

  const columnOf = (id: string): string | null => {
    if (cols.some((c) => c.id === id)) return id
    return tasks.find((t) => t.id === id)?.status ?? null
  }

  const onDragStart = (e: DragStartEvent) => {
    setActiveTask(tasks.find((t) => t.id === e.active.id) ?? null)
  }

  const onDragOver = (e: DragOverEvent) => {
    const { active, over } = e
    if (!over) return
    const activeTaskItem = tasks.find((t) => t.id === active.id)
    const toColumn = columnOf(String(over.id))
    if (!activeTaskItem || !toColumn || activeTaskItem.status === toColumn) return
    const overTasks = columnTasks(toColumn)
    const overIndex = overTasks.findIndex((t) => t.id === over.id)
    moveTask(String(active.id), toColumn, overIndex === -1 ? overTasks.length : overIndex)
  }

  const onDragEnd = (e: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const activeTaskItem = tasks.find((t) => t.id === active.id)
    const toColumn = columnOf(String(over.id))
    if (!activeTaskItem || !toColumn) return
    const overTasks = columnTasks(toColumn).filter((t) => t.id !== active.id)
    const overIndex = overTasks.findIndex((t) => t.id === over.id)
    moveTask(String(active.id), toColumn, overIndex === -1 ? overTasks.length : overIndex)
  }

  const submitNewColumn = () => {
    const name = newColumnName.trim()
    if (name) addColumn(name)
    setNewColumnName('')
    setAddingColumn(false)
  }

  const empty = visibleTasks.length === 0

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="flex h-full flex-col">
        {empty && (
          <div className="mx-3 mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-3 sm:mx-4">
            <p className="text-sm text-slate-500">
              No tasks yet — create one to get started.
            </p>
            <button
              onClick={() => openTaskModal()}
              className="flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              <PlusIcon width={13} height={13} /> New task
            </button>
          </div>
        )}
        <div className="nice-scroll flex min-h-0 flex-1 items-start gap-3 overflow-x-auto p-3 sm:p-4">
          {cols.map((col, i) => (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={columnTasks(col.id)}
              isFirst={i === 0}
              isLast={i === cols.length - 1}
              canDelete={cols.length > 1}
            />
          ))}

          <div className="w-64 shrink-0 sm:w-72">
            {addingColumn ? (
              <div className="rounded-xl bg-white p-2 shadow-sm ring-1 ring-slate-200">
                <input
                  autoFocus
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  placeholder="Column name"
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') submitNewColumn()
                    if (e.key === 'Escape') setAddingColumn(false)
                  }}
                  onBlur={submitNewColumn}
                />
              </div>
            ) : (
              <button
                onClick={() => setAddingColumn(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-500 transition hover:border-slate-400 hover:bg-white hover:text-slate-700"
              >
                <PlusIcon width={14} height={14} /> Add column
              </button>
            )}
          </div>
        </div>
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask && (
          <div className="rotate-2">
            <CardContent
              task={activeTask}
              color={taskColor(activeTask, groups)}
              groups={groups}
              className="shadow-xl ring-2 ring-blue-300"
            />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}

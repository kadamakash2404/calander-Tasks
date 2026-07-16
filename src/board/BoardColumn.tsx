import { useState } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { addHours, startOfHour } from 'date-fns'
import { useStore } from '../store'
import { useUIStore } from '../uiStore'
import Card from './Card'
import ConfirmDialog from '../components/ConfirmDialog'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons'
import type { Column, Task } from '../types'

interface BoardColumnProps {
  column: Column
  tasks: Task[]
  isFirst: boolean
  isLast: boolean
  canDelete: boolean
}

export default function BoardColumn({
  column,
  tasks,
  isFirst,
  isLast,
  canDelete,
}: BoardColumnProps) {
  const { renameColumn, moveColumn, deleteColumn } = useStore()
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(column.name)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  const commitRename = () => {
    const name = draft.trim()
    if (name && name !== column.name) renameColumn(column.id, name)
    else setDraft(column.name)
    setEditing(false)
  }

  const addCard = () => {
    const start = addHours(startOfHour(new Date()), 1)
    openTaskModal({
      defaults: {
        status: column.id,
        allDay: false,
        startDate: start.toISOString(),
        endDate: addHours(start, 1).toISOString(),
      },
    })
  }

  return (
    <div className="flex max-h-full w-64 shrink-0 flex-col rounded-xl bg-slate-100 shadow-sm ring-1 ring-slate-200/60 sm:w-72">
      <div className="group flex shrink-0 items-center gap-1 px-3 py-2.5">
        {editing ? (
          <input
            autoFocus
            className="min-w-0 flex-1 rounded-lg border border-blue-300 bg-white px-2 py-1 text-sm font-semibold outline-none ring-2 ring-blue-100"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitRename()
              if (e.key === 'Escape') {
                setDraft(column.name)
                setEditing(false)
              }
            }}
          />
        ) : (
          <button
            onClick={() => {
              setDraft(column.name)
              setEditing(true)
            }}
            className="min-w-0 flex-1 truncate rounded px-1 text-left text-sm font-semibold text-slate-700 hover:bg-slate-200"
            title="Rename column"
          >
            {column.name}
          </button>
        )}
        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-500">
          {tasks.length}
        </span>
        <div className="flex opacity-0 transition group-hover:opacity-100">
          <button
            onClick={() => moveColumn(column.id, -1)}
            disabled={isFirst}
            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 disabled:opacity-30"
            aria-label="Move column left"
          >
            <ChevronLeftIcon width={13} height={13} />
          </button>
          <button
            onClick={() => moveColumn(column.id, 1)}
            disabled={isLast}
            className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600 disabled:opacity-30"
            aria-label="Move column right"
          >
            <ChevronRightIcon width={13} height={13} />
          </button>
          <button
            onClick={() => setConfirmingDelete(true)}
            disabled={!canDelete}
            className="rounded p-1 text-slate-400 hover:bg-red-100 hover:text-red-600 disabled:opacity-30"
            aria-label="Delete column"
          >
            <TrashIcon width={13} height={13} />
          </button>
        </div>
      </div>

      <SortableContext
        items={tasks.map((t) => t.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className={`nice-scroll flex min-h-10 flex-col gap-2 overflow-y-auto px-2 pb-1 transition ${
            isOver ? 'rounded-lg bg-blue-50/60' : ''
          }`}
        >
          {tasks.map((t) => (
            <Card key={t.id} task={t} />
          ))}
          {tasks.length === 0 && (
            <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-400">
              No tasks
            </p>
          )}
        </div>
      </SortableContext>

      <button
        onClick={addCard}
        className="mx-2 mb-2 mt-1 flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-slate-200 hover:text-slate-700"
      >
        <PlusIcon width={13} height={13} /> Add card
      </button>

      {confirmingDelete && (
        <ConfirmDialog
          title="Delete column?"
          message={`“${column.name}” will be removed. Its ${tasks.length} task${
            tasks.length === 1 ? '' : 's'
          } will move to the first column.`}
          onConfirm={() => {
            deleteColumn(column.id)
            setConfirmingDelete(false)
          }}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </div>
  )
}

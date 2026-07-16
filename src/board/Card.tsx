import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format } from 'date-fns'
import { taskColor, useStore } from '../store'
import { useUIStore } from '../uiStore'
import { toDate } from '../lib/dates'
import type { Group, Task } from '../types'

export default function Card({ task }: { task: Task }) {
  const groups = useStore((s) => s.groups)
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id: task.id })

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={() => openTaskModal({ taskId: task.id })}
      className={isDragging ? 'opacity-40' : ''}
    >
      <CardContent task={task} color={taskColor(task, groups)} groups={groups} />
    </div>
  )
}

export function CardContent({
  task,
  color,
  groups,
  className = '',
}: {
  task: Task
  color: string
  groups: Group[]
  className?: string
}) {
  const group = groups.find((g) => g.id === task.groupId)
  return (
    <div
      className={`cursor-pointer rounded-lg bg-white p-3 shadow-sm ring-1 ring-slate-200/70 transition hover:shadow-md ${className}`}
    >
      <div className="mb-1.5 flex items-center gap-1.5">
        <span
          className="h-1.5 w-8 rounded-full"
          style={{ backgroundColor: color }}
          title={group?.name}
        />
        {group && <span className="text-[10px] font-medium text-slate-400">{group.name}</span>}
      </div>
      <p className="text-sm font-medium leading-snug text-slate-800">{task.title}</p>
      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
          {task.description}
        </p>
      )}
      <p className="mt-2 text-[11px] font-medium text-slate-400">
        Due {format(toDate(task.endDate), 'MMM d')}
        {!task.allDay && ` · ${format(toDate(task.endDate), 'h:mm a')}`}
      </p>
    </div>
  )
}

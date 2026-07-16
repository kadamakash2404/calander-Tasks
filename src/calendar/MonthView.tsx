import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import {
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { isTaskVisible, taskColor, useStore } from '../store'
import { useUIStore } from '../uiStore'
import { formatTimeShort, taskOnDay, toDate } from '../lib/dates'
import type { Task } from '../types'

const MAX_VISIBLE = 3
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface MonthViewProps {
  date: Date
  onShowDay: (day: Date) => void
}

export default function MonthView({ date, onShowDay }: MonthViewProps) {
  const { tasks, groups, hiddenGroupIds, updateTask } = useStore()
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(date)),
    end: endOfWeek(endOfMonth(date)),
  })
  const weeks = days.length / 7

  const visibleTasks = tasks.filter((t) => isTaskVisible(t, hiddenGroupIds))

  const tasksForDay = (day: Date) =>
    visibleTasks
      .filter((t) => taskOnDay(t, day))
      .sort((a, b) => {
        if (a.allDay !== b.allDay) return a.allDay ? -1 : 1
        return toDate(a.startDate).getTime() - toDate(b.startDate).getTime()
      })

  const onDragStart = (e: DragStartEvent) => {
    setActiveTask(tasks.find((t) => t.id === e.active.id) ?? null)
  }

  const onDragEnd = (e: DragEndEvent) => {
    setActiveTask(null)
    const { active, over } = e
    if (!over) return
    const task = tasks.find((t) => t.id === active.id)
    if (!task) return
    const targetDay = new Date(String(over.id) + 'T00:00')
    const diff = differenceInCalendarDays(targetDay, toDate(task.startDate))
    if (diff === 0) return
    updateTask(task.id, {
      startDate: addDays(toDate(task.startDate), diff).toISOString(),
      endDate: addDays(toDate(task.endDate), diff).toISOString(),
    })
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="flex h-full flex-col bg-white">
        <div className="grid shrink-0 grid-cols-7 border-b border-slate-200">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className="px-2 py-1.5 text-center text-xs font-medium text-slate-500"
            >
              {d}
            </div>
          ))}
        </div>
        <div
          className="grid min-h-0 flex-1 grid-cols-7"
          style={{ gridTemplateRows: `repeat(${weeks}, minmax(0, 1fr))` }}
        >
          {days.map((day) => (
            <DayCell
              key={day.toISOString()}
              day={day}
              inMonth={isSameMonth(day, date)}
              tasks={tasksForDay(day)}
              onShowDay={onShowDay}
              onCreate={() =>
                openTaskModal({
                  defaults: {
                    allDay: true,
                    startDate: startOfDay(day).toISOString(),
                    endDate: endOfDay(day).toISOString(),
                  },
                })
              }
              taskColorOf={(t) => taskColor(t, groups)}
            />
          ))}
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeTask && (
          <EventChip
            task={activeTask}
            color={taskColor(activeTask, groups)}
            className="pointer-events-none shadow-lg ring-2 ring-blue-300"
          />
        )}
      </DragOverlay>
    </DndContext>
  )
}

interface DayCellProps {
  day: Date
  inMonth: boolean
  tasks: Task[]
  onShowDay: (day: Date) => void
  onCreate: () => void
  taskColorOf: (t: Task) => string
}

function DayCell({ day, inMonth, tasks, onShowDay, onCreate, taskColorOf }: DayCellProps) {
  const { setNodeRef, isOver } = useDroppable({ id: format(day, 'yyyy-MM-dd') })
  const overflow = tasks.length - MAX_VISIBLE

  return (
    <div
      ref={setNodeRef}
      onClick={onCreate}
      className={`flex min-h-0 cursor-pointer flex-col gap-0.5 overflow-hidden border-b border-r border-slate-100 p-1 transition ${
        isOver ? 'bg-blue-50' : inMonth ? 'bg-white hover:bg-slate-50' : 'bg-slate-50/60'
      }`}
    >
      <div className="flex justify-center">
        <span
          className={`flex size-6 items-center justify-center rounded-full text-xs ${
            isToday(day)
              ? 'bg-blue-600 font-semibold text-white'
              : inMonth
                ? 'text-slate-700'
                : 'text-slate-400'
          }`}
        >
          {format(day, 'd')}
        </span>
      </div>
      {tasks.slice(0, MAX_VISIBLE).map((t) => (
        <DraggableChip key={t.id} task={t} color={taskColorOf(t)} />
      ))}
      {overflow > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation()
            onShowDay(day)
          }}
          className="rounded px-1.5 text-left text-[11px] font-medium text-slate-500 transition hover:bg-slate-100"
        >
          +{overflow} more
        </button>
      )}
    </div>
  )
}

function DraggableChip({ task, color }: { task: Task; color: string }) {
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({ id: task.id })

  return (
    <div ref={setNodeRef} {...attributes} {...listeners} className={isDragging ? 'opacity-40' : ''}>
      <EventChip
        task={task}
        color={color}
        onClick={(e) => {
          e.stopPropagation()
          openTaskModal({ taskId: task.id })
        }}
      />
    </div>
  )
}

export function EventChip({
  task,
  color,
  className = '',
  onClick,
}: {
  task: Task
  color: string
  className?: string
  onClick?: (e: React.MouseEvent) => void
}) {
  return (
    <div
      onClick={onClick}
      className={`flex cursor-pointer items-center gap-1 truncate rounded px-1.5 py-0.5 text-[11px] leading-4 transition hover:brightness-95 ${className}`}
      style={
        task.allDay
          ? { backgroundColor: color, color: '#fff' }
          : { backgroundColor: `${color}1a`, color: '#1e293b' }
      }
    >
      {!task.allDay && (
        <>
          <span
            className="size-1.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="shrink-0 text-[10px] text-slate-500">
            {formatTimeShort(toDate(task.startDate))}
          </span>
        </>
      )}
      <span className="truncate font-medium">{task.title}</span>
    </div>
  )
}

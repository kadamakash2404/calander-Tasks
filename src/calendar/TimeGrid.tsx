import { useEffect, useMemo, useRef, useState } from 'react'
import {
  addDays,
  addHours,
  addMinutes,
  eachDayOfInterval,
  endOfWeek,
  format,
  isSameDay,
  isToday,
  setHours,
  startOfDay,
  startOfWeek,
  subMinutes,
} from 'date-fns'
import { isTaskVisible, taskColor, useStore } from '../store'
import { useUIStore } from '../uiStore'
import { formatTimeShort, minutesInDay, toDate } from '../lib/dates'
import type { Task } from '../types'

const HOUR_PX = 48
const SNAP = 15

type DragMode = 'move' | 'resize-start' | 'resize-end'

interface DragState {
  taskId: string
  mode: DragMode
  startX: number
  startY: number
  origStart: Date
  origEnd: Date
}

interface Ghost {
  start: Date
  end: Date
}

interface TimeGridProps {
  date: Date
  numDays: 1 | 7
  onShowDay: (day: Date) => void
}

export default function TimeGrid({ date, numDays, onShowDay }: TimeGridProps) {
  const { tasks, groups, hiddenGroupIds, updateTask } = useStore()
  const openTaskModal = useUIStore((s) => s.openTaskModal)

  const days =
    numDays === 7
      ? eachDayOfInterval({ start: startOfWeek(date), end: endOfWeek(date) })
      : [date]

  const visibleTasks = tasks.filter((t) => isTaskVisible(t, hiddenGroupIds))
  // Timed same-day tasks live in the grid; all-day and multi-day tasks go to the top row
  const isAllDayLike = (t: Task) =>
    t.allDay || !isSameDay(toDate(t.startDate), toDate(t.endDate))

  const [drag, setDrag] = useState<DragState | null>(null)
  const [ghost, setGhost] = useState<Ghost | null>(null)
  const movedRef = useRef(false)
  const justDraggedRef = useRef(false)
  const columnsRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Start the day around 7 AM like Google Calendar
    scrollRef.current?.scrollTo({ top: 7 * HOUR_PX })
  }, [])

  const beginDrag = (e: React.PointerEvent, task: Task, mode: DragMode) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    movedRef.current = false
    const start = toDate(task.startDate)
    const end = toDate(task.endDate)
    setDrag({
      taskId: task.id,
      mode,
      startX: e.clientX,
      startY: e.clientY,
      origStart: start,
      origEnd: end,
    })
    setGhost({ start, end })
  }

  useEffect(() => {
    if (!drag) return
    const colWidth = (columnsRef.current?.getBoundingClientRect().width ?? 1) / days.length

    const compute = (e: PointerEvent): Ghost => {
      const dy = e.clientY - drag.startY
      const dx = e.clientX - drag.startX
      if (Math.abs(dx) + Math.abs(dy) > 5) movedRef.current = true
      const minutes = Math.round(((dy / HOUR_PX) * 60) / SNAP) * SNAP
      if (drag.mode === 'move') {
        const dayDelta = days.length > 1 ? Math.round(dx / colWidth) : 0
        return {
          start: addMinutes(addDays(drag.origStart, dayDelta), minutes),
          end: addMinutes(addDays(drag.origEnd, dayDelta), minutes),
        }
      }
      if (drag.mode === 'resize-end') {
        const min = addMinutes(drag.origStart, SNAP)
        const end = addMinutes(drag.origEnd, minutes)
        return { start: drag.origStart, end: end < min ? min : end }
      }
      const max = subMinutes(drag.origEnd, SNAP)
      const start = addMinutes(drag.origStart, minutes)
      return { start: start > max ? max : start, end: drag.origEnd }
    }

    const onMove = (e: PointerEvent) => setGhost(compute(e))
    const onUp = (e: PointerEvent) => {
      const g = compute(e)
      if (movedRef.current) {
        justDraggedRef.current = true
        setTimeout(() => {
          justDraggedRef.current = false
        }, 0)
        updateTask(drag.taskId, {
          startDate: g.start.toISOString(),
          endDate: g.end.toISOString(),
        })
      } else {
        openTaskModal({ taskId: drag.taskId })
      }
      setDrag(null)
      setGhost(null)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drag])

  const onColumnClick = (e: React.MouseEvent, day: Date) => {
    if (justDraggedRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const minutes = Math.floor(((e.clientY - rect.top) / HOUR_PX) * 2) * 30
    const start = addMinutes(startOfDay(day), minutes)
    openTaskModal({
      defaults: {
        allDay: false,
        startDate: start.toISOString(),
        endDate: addHours(start, 1).toISOString(),
      },
    })
  }

  const nowMinutes = useNowMinutes()

  return (
    <div className={`flex h-full flex-col bg-white ${drag ? 'select-none' : ''}`}>
      {/* Day headers */}
      <div className="flex shrink-0 border-b border-slate-200 pr-2">
        <div className="w-14 shrink-0" />
        {days.map((day) => (
          <button
            key={day.toISOString()}
            onClick={() => onShowDay(day)}
            className="flex flex-1 flex-col items-center gap-0.5 border-l border-slate-100 py-1.5"
          >
            <span className="text-[11px] font-medium uppercase text-slate-400">
              {format(day, 'EEE')}
            </span>
            <span
              className={`flex size-7 items-center justify-center rounded-full text-sm font-medium ${
                isToday(day) ? 'bg-blue-600 text-white' : 'text-slate-700'
              }`}
            >
              {format(day, 'd')}
            </span>
          </button>
        ))}
      </div>

      {/* All-day / multi-day row */}
      <div className="flex shrink-0 border-b border-slate-200 pr-2">
        <div className="flex w-14 shrink-0 items-center justify-end pr-2 text-[10px] text-slate-400">
          all-day
        </div>
        {days.map((day) => {
          const dayTasks = visibleTasks.filter(
            (t) =>
              isAllDayLike(t) &&
              toDate(t.startDate) <= addDays(startOfDay(day), 1) &&
              toDate(t.endDate) >= startOfDay(day),
          )
          return (
            <div
              key={day.toISOString()}
              className="flex min-h-6 flex-1 flex-col gap-0.5 border-l border-slate-100 p-0.5"
            >
              {dayTasks.map((t) => (
                <button
                  key={t.id}
                  onClick={() => openTaskModal({ taskId: t.id })}
                  className="truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium text-white transition hover:brightness-95"
                  style={{ backgroundColor: taskColor(t, groups) }}
                >
                  {t.title}
                </button>
              ))}
            </div>
          )
        })}
      </div>

      {/* Scrollable time grid */}
      <div ref={scrollRef} className="nice-scroll min-h-0 flex-1 overflow-y-auto">
        <div className="flex" style={{ height: 24 * HOUR_PX }}>
          {/* Hour labels */}
          <div className="relative w-14 shrink-0">
            {Array.from({ length: 23 }, (_, i) => (
              <span
                key={i}
                className="absolute right-2 -translate-y-1/2 text-[10px] text-slate-400"
                style={{ top: (i + 1) * HOUR_PX }}
              >
                {format(setHours(new Date(), i + 1), 'h a')}
              </span>
            ))}
          </div>

          <div ref={columnsRef} className="flex flex-1">
            {days.map((day, dayIdx) => (
              <DayColumn
                key={day.toISOString()}
                day={day}
                isLast={dayIdx === days.length - 1}
                tasks={visibleTasks.filter((t) => !isAllDayLike(t))}
                drag={drag}
                ghost={ghost}
                nowMinutes={isToday(day) ? nowMinutes : null}
                colorOf={(t) => taskColor(t, groups)}
                onColumnClick={onColumnClick}
                beginDrag={beginDrag}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function useNowMinutes() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return now.getHours() * 60 + now.getMinutes()
}

interface Positioned {
  task: Task
  startMin: number
  endMin: number
  col: number
  cols: number
  isGhost: boolean
}

function DayColumn({
  day,
  isLast,
  tasks,
  drag,
  ghost,
  nowMinutes,
  colorOf,
  onColumnClick,
  beginDrag,
}: {
  day: Date
  isLast: boolean
  tasks: Task[]
  drag: DragState | null
  ghost: Ghost | null
  nowMinutes: number | null
  colorOf: (t: Task) => string
  onColumnClick: (e: React.MouseEvent, day: Date) => void
  beginDrag: (e: React.PointerEvent, task: Task, mode: DragMode) => void
}) {
  const positioned = useMemo((): Positioned[] => {
    const segs = tasks
      .map((task) => {
        const isGhost = drag?.taskId === task.id && ghost !== null
        const start = isGhost ? ghost.start : toDate(task.startDate)
        const end = isGhost ? ghost.end : toDate(task.endDate)
        return { task, start, end, isGhost }
      })
      .filter(
        ({ start, end }) =>
          start < addDays(startOfDay(day), 1) && end > startOfDay(day),
      )
      .map(({ task, start, end, isGhost }) => {
        const startMin = minutesInDay(start, day)
        const endMin = Math.max(minutesInDay(end, day), startMin + SNAP)
        return { task, startMin, endMin, isGhost }
      })

    const layout = layoutOverlaps(
      segs.map((s) => ({ id: s.task.id, start: s.startMin, end: s.endMin })),
    )
    return segs.map((s) => ({ ...s, ...layout.get(s.task.id)! }))
  }, [tasks, day, drag, ghost])

  return (
    <div
      className={`relative flex-1 border-l border-slate-100 ${isLast ? 'border-r' : ''} ${
        drag ? '' : 'cursor-pointer'
      }`}
      onClick={(e) => onColumnClick(e, day)}
    >
      {Array.from({ length: 24 }, (_, i) => (
        <div
          key={i}
          className="absolute inset-x-0 border-t border-slate-100"
          style={{ top: i * HOUR_PX }}
        />
      ))}

      {nowMinutes !== null && (
        <div
          className="pointer-events-none absolute inset-x-0 z-20 flex items-center"
          style={{ top: (nowMinutes / 60) * HOUR_PX }}
        >
          <span className="-ml-1 size-2.5 rounded-full bg-red-500" />
          <span className="h-0.5 flex-1 bg-red-500" />
        </div>
      )}

      {positioned.map(({ task, startMin, endMin, col, cols, isGhost }) => {
        const color = colorOf(task)
        const height = ((endMin - startMin) / 60) * HOUR_PX
        return (
          <div
            key={task.id}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => beginDrag(e, task, 'move')}
            className={`absolute z-10 cursor-grab overflow-hidden rounded-md px-1.5 py-0.5 text-white transition-shadow ${
              isGhost ? 'z-30 shadow-xl ring-2 ring-white/60' : 'hover:shadow-md'
            }`}
            style={{
              top: (startMin / 60) * HOUR_PX,
              height: Math.max(height, 18),
              left: `calc(${(col / cols) * 100}% + 1px)`,
              width: `calc(${100 / cols}% - 3px)`,
              backgroundColor: color,
            }}
          >
            <p className="truncate text-[11px] font-semibold leading-4">{task.title}</p>
            {height >= 32 && (
              <p className="truncate text-[10px] leading-3 text-white/85">
                {formatTimeShort(
                  isGhost && ghost ? ghost.start : toDate(task.startDate),
                )}{' '}
                –{' '}
                {formatTimeShort(isGhost && ghost ? ghost.end : toDate(task.endDate))}
              </p>
            )}
            {/* Resize handles */}
            <div
              className="absolute inset-x-0 top-0 h-1.5 cursor-ns-resize"
              onPointerDown={(e) => beginDrag(e, task, 'resize-start')}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize"
              onPointerDown={(e) => beginDrag(e, task, 'resize-end')}
            />
          </div>
        )
      })}
    </div>
  )
}

/** Assign side-by-side columns to overlapping events (cluster-based, greedy) */
function layoutOverlaps(
  events: { id: string; start: number; end: number }[],
): Map<string, { col: number; cols: number }> {
  const result = new Map<string, { col: number; cols: number }>()
  const sorted = [...events].sort((a, b) => a.start - b.start || b.end - a.end)

  let cluster: typeof sorted = []
  let clusterEnd = -Infinity

  const flush = () => {
    const colEnds: number[] = []
    const assigned = new Map<string, number>()
    for (const e of cluster) {
      let col = colEnds.findIndex((end) => end <= e.start)
      if (col === -1) {
        col = colEnds.length
        colEnds.push(0)
      }
      colEnds[col] = e.end
      assigned.set(e.id, col)
    }
    for (const e of cluster) {
      result.set(e.id, { col: assigned.get(e.id)!, cols: colEnds.length })
    }
  }

  for (const e of sorted) {
    if (cluster.length > 0 && e.start >= clusterEnd) {
      flush()
      cluster = []
      clusterEnd = -Infinity
    }
    cluster.push(e)
    clusterEnd = Math.max(clusterEnd, e.end)
  }
  if (cluster.length > 0) flush()
  return result
}

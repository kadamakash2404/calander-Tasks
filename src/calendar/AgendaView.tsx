import { addDays, eachDayOfInterval, format, isToday, startOfDay } from 'date-fns'
import { isTaskVisible, taskColor, useStore } from '../store'
import { useUIStore } from '../uiStore'
import { formatTimeShort, taskOnDay, toDate } from '../lib/dates'
import { PlusIcon } from '../components/Icons'

const DAYS_AHEAD = 45

export default function AgendaView({ date }: { date: Date }) {
  const { tasks, groups, hiddenGroupIds } = useStore()
  const openTaskModal = useUIStore((s) => s.openTaskModal)

  const visibleTasks = tasks.filter((t) => isTaskVisible(t, hiddenGroupIds))
  const from = startOfDay(date)
  const days = eachDayOfInterval({ start: from, end: addDays(from, DAYS_AHEAD) })
    .map((day) => ({
      day,
      items: visibleTasks
        .filter((t) => taskOnDay(t, day))
        .sort((a, b) => {
          if (a.allDay !== b.allDay) return a.allDay ? -1 : 1
          return toDate(a.startDate).getTime() - toDate(b.startDate).getTime()
        }),
    }))
    .filter(({ items }) => items.length > 0)

  if (days.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-4xl">🗓️</p>
        <p className="font-medium text-slate-700">No upcoming tasks</p>
        <p className="text-sm text-slate-500">
          Nothing scheduled in the next {DAYS_AHEAD} days.
        </p>
        <button
          onClick={() => openTaskModal()}
          className="mt-1 flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <PlusIcon width={14} height={14} /> Create a task
        </button>
      </div>
    )
  }

  return (
    <div className="nice-scroll h-full overflow-y-auto bg-white">
      {days.map(({ day, items }) => (
        <div key={day.toISOString()} className="border-b border-slate-100 px-4 py-3">
          <p
            className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
              isToday(day) ? 'text-blue-600' : 'text-slate-400'
            }`}
          >
            {isToday(day) ? 'Today · ' : ''}
            {format(day, 'EEE, MMM d')}
          </p>
          <div className="space-y-1.5">
            {items.map((t) => (
              <button
                key={t.id}
                onClick={() => openTaskModal({ taskId: t.id })}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-left shadow-sm transition hover:border-slate-200 hover:shadow"
              >
                <span
                  className="h-8 w-1 shrink-0 rounded-full"
                  style={{ backgroundColor: taskColor(t, groups) }}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">
                    {t.title}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {t.allDay
                      ? 'All day'
                      : `${formatTimeShort(toDate(t.startDate))} – ${formatTimeShort(toDate(t.endDate))}`}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

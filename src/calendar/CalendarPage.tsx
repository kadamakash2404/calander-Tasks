import { useState } from 'react'
import {
  addDays,
  addMonths,
  addWeeks,
  endOfWeek,
  format,
  isSameMonth,
  startOfWeek,
} from 'date-fns'
import MonthView from './MonthView'
import TimeGrid from './TimeGrid'
import AgendaView from './AgendaView'
import MiniMonth from './MiniMonth'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons'

export type CalendarViewMode = 'month' | 'week' | 'day'

export default function CalendarPage() {
  const [view, setView] = useState<CalendarViewMode>('month')
  const [date, setDate] = useState(() => new Date())
  const [pickerOpen, setPickerOpen] = useState(false)

  const shift = (dir: -1 | 1) => {
    if (view === 'month') setDate((d) => addMonths(d, dir))
    else if (view === 'week') setDate((d) => addWeeks(d, dir))
    else setDate((d) => addDays(d, dir))
  }

  const title = () => {
    if (view === 'month') return format(date, 'MMMM yyyy')
    if (view === 'day') return format(date, 'EEEE, MMMM d, yyyy')
    const start = startOfWeek(date)
    const end = endOfWeek(date)
    return isSameMonth(start, end)
      ? `${format(start, 'MMMM d')} – ${format(end, 'd, yyyy')}`
      : `${format(start, 'MMM d')} – ${format(end, 'MMM d, yyyy')}`
  }

  const showDay = (day: Date) => {
    setDate(day)
    setView('day')
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-slate-200 bg-white px-3 py-2 sm:px-4">
        <button
          onClick={() => setDate(new Date())}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Today
        </button>
        <div className="flex items-center">
          <button
            onClick={() => shift(-1)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
            aria-label="Previous"
          >
            <ChevronLeftIcon width={18} height={18} />
          </button>
          <button
            onClick={() => shift(1)}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100"
            aria-label="Next"
          >
            <ChevronRightIcon width={18} height={18} />
          </button>
        </div>

        <div className="relative">
          <button
            onClick={() => setPickerOpen((v) => !v)}
            className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-base font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            {title()}
            <ChevronDownIcon width={14} height={14} className="text-slate-400" />
          </button>
          {pickerOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setPickerOpen(false)} />
              <div className="absolute left-0 top-11 z-40">
                <MiniMonth
                  value={date}
                  onSelect={(d) => {
                    setDate(d)
                    setPickerOpen(false)
                  }}
                />
              </div>
            </>
          )}
        </div>

        <div className="ml-auto flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
          {(['month', 'week', 'day'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`rounded-md px-3 py-1 text-sm font-medium capitalize transition ${
                view === v
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {view === 'month' && (
          <>
            <div className="hidden h-full md:block">
              <MonthView date={date} onShowDay={showDay} />
            </div>
            <div className="h-full md:hidden">
              <AgendaView date={date} />
            </div>
          </>
        )}
        {view === 'week' && <TimeGrid date={date} numDays={7} onShowDay={showDay} />}
        {view === 'day' && <TimeGrid date={date} numDays={1} onShowDay={showDay} />}
      </div>
    </div>
  )
}

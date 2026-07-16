import { useState } from 'react'
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons'

interface MiniMonthProps {
  value: Date
  onSelect: (d: Date) => void
}

export default function MiniMonth({ value, onSelect }: MiniMonthProps) {
  const [month, setMonth] = useState(() => startOfMonth(value))
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  })

  return (
    <div className="w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
      <div className="mb-2 flex items-center justify-between">
        <span className="pl-1 text-sm font-semibold text-slate-800">
          {format(month, 'MMMM yyyy')}
        </span>
        <div className="flex">
          <button
            onClick={() => setMonth((m) => addMonths(m, -1))}
            className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100"
            aria-label="Previous month"
          >
            <ChevronLeftIcon width={15} height={15} />
          </button>
          <button
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="rounded-lg p-1 text-slate-500 transition hover:bg-slate-100"
            aria-label="Next month"
          >
            <ChevronRightIcon width={15} height={15} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-medium text-slate-400">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={i} className="py-1">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {days.map((day) => {
          const selected = isSameDay(day, value)
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelect(day)}
              className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs transition ${
                selected
                  ? 'bg-blue-600 font-semibold text-white'
                  : isToday(day)
                    ? 'bg-blue-50 font-semibold text-blue-700 hover:bg-blue-100'
                    : isSameMonth(day, month)
                      ? 'text-slate-700 hover:bg-slate-100'
                      : 'text-slate-300 hover:bg-slate-50'
              }`}
            >
              {format(day, 'd')}
            </button>
          )
        })}
      </div>
    </div>
  )
}

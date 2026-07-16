import {
  endOfDay,
  format,
  isSameDay,
  startOfDay,
} from 'date-fns'
import type { Task } from '../types'

export const toDate = (iso: string) => new Date(iso)

/** Inclusive overlap between a task and a calendar day */
export function taskOnDay(task: Task, day: Date): boolean {
  const start = toDate(task.startDate)
  const end = toDate(task.endDate)
  return start <= endOfDay(day) && end >= startOfDay(day)
}

export function formatTimeShort(d: Date): string {
  return d.getMinutes() === 0 ? format(d, 'h a') : format(d, 'h:mm a')
}

export function formatTaskRange(task: Task): string {
  const start = toDate(task.startDate)
  const end = toDate(task.endDate)
  if (task.allDay) {
    return isSameDay(start, end)
      ? `${format(start, 'EEE, MMM d')} · All day`
      : `${format(start, 'MMM d')} – ${format(end, 'MMM d')} · All day`
  }
  if (isSameDay(start, end)) {
    return `${format(start, 'EEE, MMM d')} · ${formatTimeShort(start)} – ${formatTimeShort(end)}`
  }
  return `${format(start, 'MMM d, h:mm a')} – ${format(end, 'MMM d, h:mm a')}`
}

/** Minutes since midnight of `day`, clamped to [0, 1440] */
export function minutesInDay(d: Date, day: Date): number {
  const dayStart = startOfDay(day).getTime()
  return Math.max(0, Math.min(1440, (d.getTime() - dayStart) / 60000))
}

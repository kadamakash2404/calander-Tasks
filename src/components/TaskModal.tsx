import { useMemo, useState } from 'react'
import { addHours, endOfDay, format, startOfDay } from 'date-fns'
import Modal from './Modal'
import ConfirmDialog from './ConfirmDialog'
import { sortedColumns, useStore } from '../store'
import { useUIStore } from '../uiStore'
import { PALETTE } from '../types'
import { TrashIcon } from './Icons'

export default function TaskModal() {
  const taskModal = useUIStore((s) => s.taskModal)
  if (!taskModal) return null
  return <TaskModalInner key={taskModal.taskId ?? 'new'} />
}

function TaskModalInner() {
  const { taskModal, closeTaskModal } = useUIStore()
  const { tasks, groups, columns, addTask, updateTask, deleteTask } = useStore()

  const task = taskModal?.taskId ? tasks.find((t) => t.id === taskModal.taskId) : undefined
  const defaults = taskModal?.defaults

  const initial = useMemo(() => {
    const start = task
      ? new Date(task.startDate)
      : defaults?.startDate
        ? new Date(defaults.startDate)
        : addHours(startOfDay(new Date()), 9)
    const end = task
      ? new Date(task.endDate)
      : defaults?.endDate
        ? new Date(defaults.endDate)
        : addHours(start, 1)
    return {
      title: task?.title ?? '',
      description: task?.description ?? '',
      allDay: task?.allDay ?? defaults?.allDay ?? false,
      startDay: format(start, 'yyyy-MM-dd'),
      startTime: format(start, 'HH:mm'),
      endDay: format(end, 'yyyy-MM-dd'),
      endTime: format(end, 'HH:mm'),
      groupId: task?.groupId ?? defaults?.groupId ?? null,
      status: task?.status ?? defaults?.status ?? sortedColumns(columns)[0]?.id ?? 'todo',
      color: task?.color ?? '',
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  const save = () => {
    if (!form.title.trim()) {
      setError('A title is required.')
      return
    }
    const start = form.allDay
      ? startOfDay(new Date(form.startDay + 'T00:00'))
      : new Date(`${form.startDay}T${form.startTime}`)
    const end = form.allDay
      ? endOfDay(new Date(form.endDay + 'T00:00'))
      : new Date(`${form.endDay}T${form.endTime}`)
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      setError('Please fill in valid dates.')
      return
    }
    if (end < start) {
      setError('The end date must be after the start date.')
      return
    }
    const data = {
      title: form.title.trim(),
      description: form.description,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      allDay: form.allDay,
      groupId: form.groupId,
      status: form.status,
      color: form.color,
    }
    if (task) updateTask(task.id, data)
    else addTask(data)
    closeTaskModal()
  }

  const inputCls =
    'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
  const labelCls = 'mb-1 block text-xs font-medium tracking-wide text-slate-500'

  return (
    <Modal title={task ? 'Edit task' : 'New task'} onClose={closeTaskModal}>
      <div className="space-y-4">
        <div>
          <label className={labelCls}>Title *</label>
          <input
            autoFocus
            className={inputCls}
            placeholder="e.g. Team standup"
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save()
            }}
          />
        </div>

        <div>
          <label className={labelCls}>Description</label>
          <textarea
            className={`${inputCls} min-h-20 resize-y`}
            placeholder="Add details…"
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </div>

        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="size-4 accent-blue-600"
            checked={form.allDay}
            onChange={(e) => set('allDay', e.target.checked)}
          />
          All day
        </label>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Starts</label>
            <input
              type="date"
              className={inputCls}
              value={form.startDay}
              onChange={(e) => set('startDay', e.target.value)}
            />
          </div>
          {!form.allDay && (
            <div>
              <label className={labelCls}>Time</label>
              <input
                type="time"
                className={inputCls}
                value={form.startTime}
                onChange={(e) => set('startTime', e.target.value)}
              />
            </div>
          )}
          {form.allDay && <div />}
          <div>
            <label className={labelCls}>Ends</label>
            <input
              type="date"
              className={inputCls}
              value={form.endDay}
              onChange={(e) => set('endDay', e.target.value)}
            />
          </div>
          {!form.allDay && (
            <div>
              <label className={labelCls}>Time</label>
              <input
                type="time"
                className={inputCls}
                value={form.endTime}
                onChange={(e) => set('endTime', e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Group</label>
            <select
              className={inputCls}
              value={form.groupId ?? ''}
              onChange={(e) => set('groupId', e.target.value || null)}
            >
              <option value="">No group</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Status</label>
            <select
              className={inputCls}
              value={form.status}
              onChange={(e) => set('status', e.target.value)}
            >
              {sortedColumns(columns).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={labelCls}>Color</label>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => set('color', '')}
              className={`rounded-full border px-2.5 py-1 text-xs transition ${
                form.color === ''
                  ? 'border-blue-400 bg-blue-50 text-blue-700'
                  : 'border-slate-200 text-slate-500 hover:bg-slate-50'
              }`}
            >
              Group color
            </button>
            {PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set('color', c)}
                className={`size-6 rounded-full transition hover:scale-110 ${
                  form.color === c ? 'ring-2 ring-slate-700 ring-offset-2' : ''
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        {error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        <div className="flex items-center justify-between pt-1">
          {task ? (
            <button
              onClick={() => setConfirmingDelete(true)}
              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <TrashIcon /> Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              onClick={closeTaskModal}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              onClick={save}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              {task ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>

      {confirmingDelete && task && (
        <ConfirmDialog
          title="Delete task?"
          message={`“${task.title}” will be permanently deleted.`}
          onConfirm={() => {
            deleteTask(task.id)
            closeTaskModal()
          }}
          onCancel={() => setConfirmingDelete(false)}
        />
      )}
    </Modal>
  )
}

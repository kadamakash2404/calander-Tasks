import { useState } from 'react'
import { useStore } from '../store'
import { UNGROUPED } from '../types'
import { CheckIcon, FilterIcon } from './Icons'

export default function GroupFilter() {
  const [open, setOpen] = useState(false)
  const { groups, hiddenGroupIds, toggleGroupHidden } = useStore()
  const activeFilter = hiddenGroupIds.length > 0

  const Row = ({ id, name, color }: { id: string; name: string; color: string }) => {
    const visible = !hiddenGroupIds.includes(id)
    return (
      <button
        onClick={() => toggleGroupHidden(id)}
        className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-slate-50"
      >
        <span
          className={`flex size-4 items-center justify-center rounded border transition ${
            visible ? 'border-transparent text-white' : 'border-slate-300 bg-white text-transparent'
          }`}
          style={{ backgroundColor: visible ? color : undefined }}
        >
          <CheckIcon width={11} height={11} strokeWidth={3} />
        </span>
        <span className={visible ? 'text-slate-700' : 'text-slate-400'}>{name}</span>
      </button>
    )
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
          activeFilter
            ? 'border-blue-200 bg-blue-50 text-blue-700'
            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
        }`}
      >
        <FilterIcon width={14} height={14} />
        <span className="hidden sm:inline">Groups</span>
        {activeFilter && (
          <span className="rounded-full bg-blue-600 px-1.5 text-[10px] font-semibold text-white">
            {hiddenGroupIds.length}
          </span>
        )}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-10 z-40 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
            <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Show groups
            </p>
            {groups.map((g) => (
              <Row key={g.id} id={g.id} name={g.name} color={g.color} />
            ))}
            <Row id={UNGROUPED} name="No group" color="#94a3b8" />
          </div>
        </>
      )}
    </div>
  )
}

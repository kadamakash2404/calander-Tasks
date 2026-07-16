import { useState } from 'react'
import Modal from './Modal'
import { useStore } from '../store'
import { useUIStore } from '../uiStore'
import { PALETTE } from '../types'
import { PlusIcon, TrashIcon } from './Icons'

export default function GroupsPanel() {
  const open = useUIStore((s) => s.groupsPanelOpen)
  if (!open) return null
  return <GroupsPanelInner />
}

function GroupsPanelInner() {
  const setOpen = useUIStore((s) => s.setGroupsPanelOpen)
  const { groups, tasks, addGroup, updateGroup, deleteGroup } = useStore()
  const [newName, setNewName] = useState('')
  const [deleting, setDeleting] = useState<{ id: string; reassignTo: string } | null>(null)

  const taskCount = (groupId: string) => tasks.filter((t) => t.groupId === groupId).length

  const submitNew = () => {
    const name = newName.trim()
    if (!name) return
    addGroup(name, PALETTE[groups.length % PALETTE.length])
    setNewName('')
  }

  return (
    <Modal title="Groups" onClose={() => setOpen(false)}>
      <div className="space-y-3">
        {groups.length === 0 && (
          <p className="py-4 text-center text-sm text-slate-500">
            No groups yet — add one below to color-code your tasks.
          </p>
        )}

        {groups.map((g) => (
          <div key={g.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex items-center gap-3">
              <ColorDot color={g.color} onPick={(c) => updateGroup(g.id, { color: c })} />
              <input
                className="min-w-0 flex-1 rounded-lg border border-transparent px-2 py-1.5 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                value={g.name}
                onChange={(e) => updateGroup(g.id, { name: e.target.value })}
              />
              <span className="shrink-0 text-xs text-slate-400">
                {taskCount(g.id)} task{taskCount(g.id) === 1 ? '' : 's'}
              </span>
              <button
                onClick={() =>
                  taskCount(g.id) > 0
                    ? setDeleting({ id: g.id, reassignTo: '' })
                    : deleteGroup(g.id, null)
                }
                className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                aria-label={`Delete ${g.name}`}
              >
                <TrashIcon />
              </button>
            </div>

            {deleting?.id === g.id && (
              <div className="mt-3 rounded-lg bg-amber-50 p-3 text-sm">
                <p className="font-medium text-amber-800">
                  This group has {taskCount(g.id)} task{taskCount(g.id) === 1 ? '' : 's'}.
                  What should happen to them?
                </p>
                <select
                  className="mt-2 w-full rounded-lg border border-amber-200 bg-white px-2 py-1.5 text-sm outline-none"
                  value={deleting.reassignTo}
                  onChange={(e) => setDeleting({ id: g.id, reassignTo: e.target.value })}
                >
                  <option value="">Leave ungrouped</option>
                  {groups
                    .filter((other) => other.id !== g.id)
                    .map((other) => (
                      <option key={other.id} value={other.id}>
                        Move to “{other.name}”
                      </option>
                    ))}
                </select>
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    onClick={() => setDeleting(null)}
                    className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-white/60"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      deleteGroup(g.id, deleting.reassignTo || null)
                      setDeleting(null)
                    }}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
                  >
                    Delete group
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        <div className="flex gap-2 pt-1">
          <input
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            placeholder="New group name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submitNew()
            }}
          />
          <button
            onClick={submitNew}
            disabled={!newName.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-40"
          >
            <PlusIcon /> Add
          </button>
        </div>
      </div>
    </Modal>
  )
}

function ColorDot({ color, onPick }: { color: string; onPick: (c: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="relative shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="size-6 rounded-full ring-offset-2 transition hover:ring-2 hover:ring-slate-300"
        style={{ backgroundColor: color }}
        aria-label="Change color"
      />
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-8 z-20 grid w-40 grid-cols-5 gap-1.5 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {PALETTE.map((c) => (
              <button
                key={c}
                onClick={() => {
                  onPick(c)
                  setOpen(false)
                }}
                className={`size-6 rounded-full transition hover:scale-110 ${
                  c === color ? 'ring-2 ring-slate-700 ring-offset-1' : ''
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

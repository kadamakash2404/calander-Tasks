import { NavLink, Outlet } from 'react-router-dom'
import { useUIStore } from '../uiStore'
import GroupFilter from './GroupFilter'
import TaskModal from './TaskModal'
import GroupsPanel from './GroupsPanel'
import { BoardIcon, CalendarIcon, PlusIcon, SettingsIcon } from './Icons'

const tabCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100'
  }`

const mobileTabCls = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium transition ${
    isActive ? 'text-blue-600' : 'text-slate-500'
  }`

export default function Layout() {
  const openTaskModal = useUIStore((s) => s.openTaskModal)
  const setGroupsPanelOpen = useUIStore((s) => s.setGroupsPanelOpen)

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-2 pr-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <CalendarIcon width={18} height={18} />
          </div>
          <span className="hidden text-base font-semibold text-slate-900 sm:block">
            TaskCal
          </span>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          <NavLink to="/calendar" className={tabCls}>
            <CalendarIcon width={15} height={15} /> Calendar
          </NavLink>
          <NavLink to="/board" className={tabCls}>
            <BoardIcon width={15} height={15} /> Board
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <GroupFilter />
          <button
            onClick={() => setGroupsPanelOpen(true)}
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50"
            aria-label="Manage groups"
          >
            <SettingsIcon width={15} height={15} />
          </button>
          <button
            onClick={() => openTaskModal()}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            <PlusIcon width={14} height={14} />
            <span className="hidden sm:inline">New task</span>
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 pb-14 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile bottom navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white md:hidden">
        <NavLink to="/calendar" className={mobileTabCls}>
          <CalendarIcon width={20} height={20} /> Calendar
        </NavLink>
        <NavLink to="/board" className={mobileTabCls}>
          <BoardIcon width={20} height={20} /> Board
        </NavLink>
      </nav>

      <TaskModal />
      <GroupsPanel />
    </div>
  )
}

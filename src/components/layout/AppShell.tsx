import { NavLink, Outlet } from 'react-router-dom'
import { CalendarIcon, DataIcon, HomeIcon, InboxIcon, StudyIcon, TasksIcon, TomorrowIcon } from '../icons'

const navigation = [
  { to: '/', label: 'Today', icon: HomeIcon },
  { to: '/tomorrow', label: 'Tomorrow', icon: TomorrowIcon },
  { to: '/tasks', label: 'Planner', icon: TasksIcon },
  { to: '/inbox', label: 'Inbox', icon: InboxIcon },
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/study', label: 'Study', icon: StudyIcon },
  { to: '/data', label: 'Data', icon: DataIcon },
]

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-lg font-bold text-white">P</span>
      <span className="text-lg font-bold tracking-tight text-ink">PersonalFlow</span>
    </div>
  )
}

export function AppShell() {
  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-black/5 bg-[#fbfcf8] px-5 py-7 lg:flex">
        <Brand />
        <nav className="mt-10 space-y-1" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${isActive ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-ink'}`}>
              <Icon />{label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-2xl bg-brand-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">PersonalFlow v0.2</p>
          <p className="mt-1 text-sm leading-5 text-slate-600">Plan tasks, events, and the next day clearly.</p>
        </div>
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center border-b border-black/5 bg-canvas/95 px-4 backdrop-blur lg:hidden">
        <Brand />
      </header>

      <main className="pb-24 lg:ml-64 lg:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-7 border-t border-black/5 bg-white/95 px-0.5 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden" aria-label="Mobile navigation">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-medium sm:text-[10px] ${isActive ? 'text-brand-700' : 'text-slate-500'}`}>
            <Icon className="h-5 w-5" />{label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

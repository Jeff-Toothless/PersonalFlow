import { useMemo, useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { EventItem } from '../components/events/EventItem'
import { PageHeader } from '../components/PageHeader'
import { ChevronLeftIcon, ChevronRightIcon } from '../components/icons'
import { TaskItem } from '../components/tasks/TaskItem'
import { useEvents } from '../context/EventContext'
import { useTasks } from '../context/TaskContext'
import type { PlannerEvent } from '../types/event'
import type { Task } from '../types/task'
import { dateKeysBetween, formatLongDate, sortTasks, toDateKey } from '../utils/date'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
interface DateItems { tasks: Task[]; events: PlannerEvent[] }

export function CalendarPage() {
  const { tasks, toggleTask } = useTasks()
  const { events } = useEvents()
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1) })
  const monthPrefix = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const monthStart = `${monthPrefix}-01`
  const monthEnd = `${monthPrefix}-${String(daysInMonth).padStart(2, '0')}`
  const monthTasks = useMemo(() => sortTasks(tasks.filter((task) => task.dueDate.startsWith(monthPrefix))), [tasks, monthPrefix])
  const monthEvents = useMemo(() => events.filter((event) => event.startDate <= monthEnd && event.endDate >= monthStart), [events, monthEnd, monthStart])
  const grouped = useMemo(() => {
    const groups = new Map<string, DateItems>()
    const getGroup = (date: string) => groups.get(date) || { tasks: [], events: [] }
    monthTasks.forEach((task) => { const group = getGroup(task.dueDate); group.tasks.push(task); groups.set(task.dueDate, group) })
    monthEvents.forEach((event) => dateKeysBetween(event.startDate, event.endDate).filter((date) => date.startsWith(monthPrefix)).forEach((date) => { const group = getGroup(date); group.events.push(event); groups.set(date, group) }))
    return new Map([...groups.entries()].sort(([left], [right]) => left.localeCompare(right)))
  }, [monthTasks, monthEvents, monthPrefix])
  const leadingDays = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7
  const cells = [...Array(leadingDays).fill(null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)]
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month)
  const moveMonth = (offset: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1))

  return (
    <div>
      <PageHeader title="Calendar" description="See task deadlines and scheduled events on the dates they occur." />
      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_.85fr]">
        <section className="card p-4 sm:p-6 xl:sticky xl:top-10">
          <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-bold text-ink">{monthLabel}</h2><div className="flex gap-1"><button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-slate-100" onClick={() => moveMonth(-1)} aria-label="Previous month"><ChevronLeftIcon /></button><button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-slate-100" onClick={() => moveMonth(1)} aria-label="Next month"><ChevronRightIcon /></button></div></div>
          <div className="grid grid-cols-7 gap-1 text-center">{weekdays.map((day) => <div key={day} className="pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400 sm:text-xs">{day}</div>)}{cells.map((day, index) => { const key = day ? toDateKey(new Date(month.getFullYear(), month.getMonth(), day)) : ''; const items = key ? grouped.get(key) : undefined; const count = (items?.tasks.length || 0) + (items?.events.length || 0); return <div key={`${day}-${index}`} className={`relative aspect-square rounded-lg p-1 text-left text-xs sm:rounded-xl sm:p-2 sm:text-sm ${day ? 'bg-slate-50 text-slate-700' : ''}`}><span>{day}</span>{count > 0 && <span className="absolute bottom-1 left-1 right-1 truncate rounded-full bg-brand-100 px-1 py-0.5 text-center text-[9px] font-semibold text-brand-700 sm:bottom-2 sm:left-2 sm:right-2 sm:text-[10px]">{count} {count === 1 ? 'item' : 'items'}</span>}</div> })}</div>
        </section>
        <section data-testid="calendar-agenda" className="card p-4 sm:p-6 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto xl:overscroll-contain">
          <div className="xl:sticky xl:top-0 xl:z-10 xl:-mx-2 xl:bg-white xl:px-2 xl:pb-3"><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Agenda</p><h2 className="mt-1 text-xl font-bold text-ink">{monthLabel}</h2></div>
          {grouped.size ? <div className="mt-5 space-y-5">{[...grouped.entries()].map(([date, items]) => <div key={date}><h3 className="mb-2 text-sm font-semibold text-slate-500">{formatLongDate(date)}</h3><div className="space-y-2">{items.events.map((event) => <EventItem key={`${date}-${event.id}`} event={event} compact />)}{items.tasks.map((task) => <TaskItem key={task.id} task={task} compact onToggle={() => toggleTask(task.id)} />)}</div></div>)}</div> : <div className="mt-5"><EmptyState title="No planner items this month" description="Task deadlines and events will appear here on their calendar dates." /></div>}
        </section>
      </div>
    </div>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { PlusIcon } from '../components/icons'
import { TaskForm } from '../components/tasks/TaskForm'
import { TaskItem } from '../components/tasks/TaskItem'
import { EventForm } from '../components/events/EventForm'
import { EventItem } from '../components/events/EventItem'
import { useTasks } from '../context/TaskContext'
import { useEvents } from '../context/EventContext'
import type { PlannerEvent, PlannerEventInput } from '../types/event'
import type { Task, TaskInput } from '../types/task'
import { sortTasks } from '../utils/date'

type Filter = 'All' | 'Pending' | 'Completed'
type PlannerView = 'Tasks' | 'Events'

export function TasksPage() {
  const { tasks, createTask, updateTask, deleteTask, toggleTask } = useTasks()
  const { events, createEvent, updateEvent, deleteEvent } = useEvents()
  const [searchParams, setSearchParams] = useSearchParams()
  const [editing, setEditing] = useState<Task | undefined>()
  const [formOpen, setFormOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('All')
  const [view, setView] = useState<PlannerView>('Tasks')
  const [editingEvent, setEditingEvent] = useState<PlannerEvent | undefined>()
  const [eventFormOpen, setEventFormOpen] = useState(false)

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setFormOpen(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const visibleTasks = useMemo(() => sortTasks(tasks.filter((task) => filter === 'All' || (filter === 'Completed' ? task.completed : !task.completed))), [tasks, filter])

  function closeForm() { setFormOpen(false); setEditing(undefined) }
  function closeEventForm() { setEventFormOpen(false); setEditingEvent(undefined) }
  function submit(input: TaskInput) { editing ? updateTask(editing.id, input) : createTask(input); closeForm() }
  function submitEvent(input: PlannerEventInput) { editingEvent ? updateEvent(editingEvent.id, input) : createEvent(input); closeEventForm() }
  function confirmDelete(task: Task) {
    if (window.confirm(`Delete “${task.title}”? This cannot be undone.`)) deleteTask(task.id)
  }
  function confirmDeleteEvent(event: PlannerEvent) {
    if (window.confirm(`Delete “${event.title}”? This cannot be undone.`)) deleteEvent(event.id)
  }

  return (
    <div>
      <PageHeader title="Planner" description="Manage actionable tasks and scheduled events in one place." action={<button type="button" className="btn-primary gap-2" onClick={() => view === 'Tasks' ? setFormOpen(true) : setEventFormOpen(true)}><PlusIcon className="h-5 w-5" />New {view === 'Tasks' ? 'task' : 'event'}</button>} />
      <section className="card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex rounded-xl bg-slate-100 p-1" aria-label="Planner record type">{(['Tasks', 'Events'] as PlannerView[]).map((value) => <button key={value} type="button" onClick={() => setView(value)} className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none ${view === value ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'}`}>{value}</button>)}</div>
          <p className="text-sm text-slate-500">{view === 'Tasks' ? `${visibleTasks.length} ${visibleTasks.length === 1 ? 'task' : 'tasks'}` : `${events.length} ${events.length === 1 ? 'event' : 'events'}`}</p>
        </div>
        {view === 'Tasks' && <div className="flex border-b border-slate-100 px-4 py-3 sm:px-6"><div className="flex rounded-xl bg-slate-100 p-1" aria-label="Filter tasks">{(['All', 'Pending', 'Completed'] as Filter[]).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:flex-none ${filter === value ? 'bg-white text-ink shadow-sm' : 'text-slate-500 hover:text-ink'}`}>{value}</button>)}</div></div>}
        <div className="p-4 sm:p-6">{view === 'Tasks' ? (visibleTasks.length ? <div className="space-y-3">{visibleTasks.map((task) => <TaskItem key={task.id} task={task} onToggle={() => toggleTask(task.id)} onEdit={() => { setEditing(task); setFormOpen(true) }} onDelete={() => confirmDelete(task)} />)}</div> : <EmptyState title={tasks.length ? `No ${filter.toLowerCase()} tasks` : 'Your task list is clear'} description={tasks.length ? 'Try another filter to see your tasks.' : 'Create your first task and give your day some shape.'} action={!tasks.length && <button type="button" className="btn-primary" onClick={() => setFormOpen(true)}>Create a task</button>} />) : (events.length ? <div className="space-y-3">{[...events].sort((a, b) => `${a.startDate}T${a.startTime || ''}`.localeCompare(`${b.startDate}T${b.startTime || ''}`)).map((event) => <EventItem key={event.id} event={event} onEdit={() => { setEditingEvent(event); setEventFormOpen(true) }} onDelete={() => confirmDeleteEvent(event)} />)}</div> : <EmptyState title="No events scheduled" description="Create a scheduled occurrence with a required date range and optional times." action={<button type="button" className="btn-primary" onClick={() => setEventFormOpen(true)}>Create an event</button>} />)}</div>
      </section>
      {formOpen && <TaskForm task={editing} onSubmit={submit} onClose={closeForm} />}
      {eventFormOpen && <EventForm event={editingEvent} onSubmit={submitEvent} onClose={closeEventForm} />}
    </div>
  )
}

import { EmptyState } from '../components/EmptyState'
import { EventItem } from '../components/events/EventItem'
import { PageHeader } from '../components/PageHeader'
import { ReviewSessionItem } from '../components/study/ReviewSessionItem'
import { TaskItem } from '../components/tasks/TaskItem'
import { useEvents } from '../context/EventContext'
import { useStudy } from '../context/StudyContext'
import { useTasks } from '../context/TaskContext'
import { formatLongDate, sortTasks, tomorrowKey } from '../utils/date'

export function TomorrowPage() {
  const { tasks } = useTasks()
  const { events } = useEvents()
  const { reviewSessions } = useStudy()
  const tomorrow = tomorrowKey()
  const tomorrowTasks = sortTasks(tasks.filter((task) => task.dueDate === tomorrow))
  const tomorrowEvents = [...events].filter((event) => event.startDate <= tomorrow && event.endDate >= tomorrow).sort((left, right) => (left.startTime || '').localeCompare(right.startTime || ''))
  const tomorrowReviews = [...reviewSessions].filter((session) => session.status === 'pending' && session.reviewDate === tomorrow).sort((left, right) => left.course.localeCompare(right.course))

  return (
    <div>
      <PageHeader eyebrow="Basic next-day overview" title="Tomorrow" description={`${formatLongDate(tomorrow)} · Read-only items from your existing Planner and Study data.`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-widest text-violet-600">Schedule</p><h2 className="mt-1 text-xl font-bold text-ink">Tomorrow’s events</h2>{tomorrowEvents.length ? <div className="mt-5 space-y-3">{tomorrowEvents.map((event) => <EventItem key={event.id} event={event} />)}</div> : <div className="mt-5"><EmptyState title="No events tomorrow" description="Events spanning tomorrow will appear here." /></div>}</section>
        <section className="card p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Deadlines</p><h2 className="mt-1 text-xl font-bold text-ink">Tasks due tomorrow</h2>{tomorrowTasks.length ? <div className="mt-5 space-y-3">{tomorrowTasks.map((task) => <TaskItem key={task.id} task={task} />)}</div> : <div className="mt-5"><EmptyState title="No tasks due tomorrow" description="Tasks use their existing due dates; nothing is duplicated here." /></div>}</section>
        <section className="card p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-widest text-amber-600">Study</p><h2 className="mt-1 text-xl font-bold text-ink">Reviews due tomorrow</h2>{tomorrowReviews.length ? <div className="mt-5 space-y-3">{tomorrowReviews.map((session) => <ReviewSessionItem key={session.id} session={session} />)}</div> : <div className="mt-5"><EmptyState title="No reviews tomorrow" description="Pending Study reviews scheduled tomorrow will appear here." /></div>}</section>
      </div>
    </div>
  )
}

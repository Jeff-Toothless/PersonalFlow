import { Link } from 'react-router-dom'
import { useTasks } from '../context/TaskContext'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { TaskItem } from '../components/tasks/TaskItem'
import { PlusIcon } from '../components/icons'
import { formatLongDate, sortTasks, todayKey } from '../utils/date'
import { useStudy } from '../context/StudyContext'

export function DashboardPage() {
  const { tasks, toggleTask } = useTasks()
  const { reviewSessions } = useStudy()
  const today = todayKey()
  const todayTasks = sortTasks(tasks.filter((task) => task.dueDate === today))
  const upcoming = sortTasks(tasks.filter((task) => !task.completed && task.dueDate > today)).slice(0, 4)
  const completed = tasks.filter((task) => task.completed).length
  const pending = tasks.length - completed
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0
  const todayReviews = reviewSessions.filter((session) => session.status === 'pending' && session.reviewDate === today)
  const overdueReviews = reviewSessions.filter((session) => session.status === 'pending' && session.reviewDate < today)

  return (
    <div>
      <PageHeader eyebrow={formatLongDate(today)} title="Make today count." description="A clear view of what needs your attention—nothing more." action={<Link to="/tasks?new=1" className="btn-primary gap-2"><PlusIcon className="h-5 w-5" />Add task</Link>} />
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Task summary">
        <div className="card p-5"><p className="text-sm font-medium text-slate-500">Pending</p><p className="mt-2 text-3xl font-bold text-ink">{pending}</p><p className="mt-1 text-xs text-slate-400">tasks to move forward</p></div>
        <div className="card p-5"><p className="text-sm font-medium text-slate-500">Completed</p><p className="mt-2 text-3xl font-bold text-brand-600">{completed}</p><p className="mt-1 text-xs text-slate-400">all-time wins</p></div>
        <div className="card p-5">
          <div className="flex items-center justify-between"><p className="text-sm font-medium text-slate-500">Overall progress</p><span className="text-sm font-bold text-brand-700">{progress}%</span></div>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Overall task progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><div className="h-full rounded-full bg-brand-500 transition-[width]" style={{ width: `${progress}%` }} /></div>
          <p className="mt-3 text-xs text-slate-400">{tasks.length ? `${completed} of ${tasks.length} tasks done` : 'Add your first task to begin'}</p>
        </div>
      </section>
      <section className="card mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6" aria-label="Today's review summary">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Study focus</p><h2 className="mt-1 text-xl font-bold text-ink">Today’s reviews</h2><p className="mt-1 text-sm text-slate-500">{todayReviews.length ? `${todayReviews.length} ${todayReviews.length === 1 ? 'review is' : 'reviews are'} scheduled today.` : 'No reviews are scheduled today.'}{overdueReviews.length > 0 && <span className="font-semibold text-red-600"> {overdueReviews.length} overdue.</span>}</p></div>
        <Link to="/study" className="btn-secondary shrink-0">Open study plan</Link>
      </section>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_.85fr]">
        <section className="card p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Focus</p><h2 className="mt-1 text-xl font-bold text-ink">Today’s tasks</h2></div><Link to="/tasks" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link></div>
          {todayTasks.length ? <div className="space-y-3">{todayTasks.map((task) => <TaskItem key={task.id} task={task} compact onToggle={() => toggleTask(task.id)} />)}</div> : <EmptyState title="Today is open" description="No tasks are due today. Add one when you’re ready to focus." action={<Link to="/tasks?new=1" className="text-sm font-semibold text-brand-700 hover:underline">Create today’s first task</Link>} />}
        </section>
        <section className="card p-5 sm:p-6">
          <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-widest text-amber-600">On the horizon</p><h2 className="mt-1 text-xl font-bold text-ink">Upcoming deadlines</h2></div>
          {upcoming.length ? <div className="space-y-3">{upcoming.map((task) => <TaskItem key={task.id} task={task} compact onToggle={() => toggleTask(task.id)} />)}</div> : <EmptyState title="No upcoming deadlines" description="Future due dates will appear here as you plan ahead." />}
        </section>
      </div>
    </div>
  )
}

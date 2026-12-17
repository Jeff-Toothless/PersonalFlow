import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { TaskProvider } from './context/TaskContext'
import { StudyProvider } from './context/StudyContext'
import { EmailProvider } from './context/EmailContext'
import { EventProvider } from './context/EventContext'
import { CalendarPage } from './pages/CalendarPage'
import { DashboardPage } from './pages/DashboardPage'
import { StudyPage } from './pages/StudyPage'
import { TasksPage } from './pages/TasksPage'
import { InboxPage } from './pages/InboxPage'
import { TomorrowPage } from './pages/TomorrowPage'
import { DataManagementPage } from './pages/DataManagementPage'

export default function App() {
  return (
    <BrowserRouter>
      <TaskProvider>
        <EventProvider>
          <StudyProvider>
            <EmailProvider>
              <Routes>
                <Route element={<AppShell />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="tomorrow" element={<TomorrowPage />} />
                  <Route path="tasks" element={<TasksPage />} />
                  <Route path="inbox" element={<InboxPage />} />
                  <Route path="calendar" element={<CalendarPage />} />
                  <Route path="study" element={<StudyPage />} />
                  <Route path="data" element={<DataManagementPage />} />
                </Route>
              </Routes>
            </EmailProvider>
          </StudyProvider>
        </EventProvider>
      </TaskProvider>
    </BrowserRouter>
  )
}

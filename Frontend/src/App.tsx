
import { useState } from 'react'
import './App.css'

const initialTasks = [
  { id: 1, title: 'Design homepage', project: 'Website Development', priority: 'High', status: 'In Progress', date: 'Dec 14' },
  { id: 2, title: 'Build authentication page', project: 'Website Development', priority: 'Medium', status: 'To Do', date: 'Dec 16' },
  { id: 3, title: 'Prepare project documentation', project: 'TaskFlow', priority: 'Low', status: 'Completed', date: 'Dec 12' },
  { id: 4, title: 'Create dashboard layout', project: 'TaskFlow', priority: 'High', status: 'In Progress', date: 'Dec 15' },
]

function App() {
  const [activePage, setActivePage] = useState('Overview')
  const [tasks, setTasks] = useState(initialTasks)

  const completed = tasks.filter(task => task.status === 'Completed').length
  const inProgress = tasks.filter(task => task.status === 'In Progress').length
  const todo = tasks.filter(task => task.status === 'To Do').length

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <span>taskflow<span className="brand-dot">.</span></span>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {['Overview', 'My Tasks', 'Projects', 'Calendar', 'Team'].map(page => (
            <button
              key={page}
              className={`nav-item ${activePage === page ? 'active' : ''}`}
              onClick={() => setActivePage(page)}
            >
              <span className="nav-symbol">
                {page === 'Overview' ? '▦' :
                 page === 'My Tasks' ? '☑' :
                 page === 'Projects' ? '▣' :
                 page === 'Calendar' ? '▤' : '♧'}
              </span>
              {page}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <strong>Stay productive</strong>
            <p>Keep your projects organised and your goals on track.</p>
          </div>

          <div className="profile">
            <div className="avatar">V</div>
            <div className="profile-info">
              <strong>Viraj Dave</strong>
              <span>Workspace member</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> {activePage}</div>
          <div className="topbar-right">
            <div className="search-box">
              <span>⌕</span>
              <input placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </div>
            <button className="notification-button" aria-label="Notifications">♧</button>
            <div className="avatar small-avatar">V</div>
          </div>
        </header>

        <section className="dashboard">
          <div className="welcome-row">
            <div>
              <div className="date-label">THURSDAY, DECEMBER 11</div>
              <h1>{activePage === 'Overview' ? 'Good morning, Viraj' : activePage}</h1>
              <p className="welcome-subtitle">
                {activePage === 'Overview'
                  ? "Here's what's happening with your projects today."
                  : `Manage and organise your ${activePage.toLowerCase()}.`}
              </p>
            </div>
            <button className="primary-button" onClick={() => {
              const title = window.prompt('Enter your new task name:')
              if (title?.trim()) {
                setTasks([...tasks, {
                  id: Date.now(),
                  title: title.trim(),
                  project: 'Personal',
                  priority: 'Medium',
                  status: 'To Do',
                  date: 'No date',
                }])
              }
            }}>
              <span>＋</span> New Task
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Tasks</span>
                <span className="stat-icon blue">▤</span>
              </div>
              <div className="stat-number">{tasks.length}</div>
              <div className="stat-note">Tasks in your workspace</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>In Progress</span>
                <span className="stat-icon orange">◷</span>
              </div>
              <div className="stat-number">{inProgress}</div>
              <div className="stat-note">Currently being worked on</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Completed</span>
                <span className="stat-icon green">✓</span>
              </div>
              <div className="stat-number">{completed}</div>
              <div className="stat-note">Successfully finished</div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>To Do</span>
                <span className="stat-icon purple">☷</span>
              </div>
              <div className="stat-number">{todo}</div>
              <div className="stat-note">Waiting to be started</div>
            </div>
          </div>

          <div className="content-grid">
            <section className="panel tasks-panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Tasks</h2>
                  <p>Keep track of your latest work.</p>
                </div>
                <button className="text-button" onClick={() => setActivePage('My Tasks')}>
                  View all →
                </button>
              </div>

              <div className="task-list">
                {tasks.slice(0, 5).map(task => (
                  <div className="task-row" key={task.id}>
                    <button
                      className={`task-check ${task.status === 'Completed' ? 'checked' : ''}`}
                      aria-label="Toggle task completion"
                      onClick={() => setTasks(tasks.map(item =>
                        item.id === task.id
                          ? { ...item, status: item.status === 'Completed' ? 'To Do' : 'Completed' }
                          : item
                      ))}
                    >
                      {task.status === 'Completed' ? '✓' : ''}
                    </button>
                    <div className="task-details">
                      <strong className={task.status === 'Completed' ? 'finished' : ''}>{task.title}</strong>
                      <span>{task.project}</span>
                    </div>
                    <span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span>
                    <span className={`status ${task.status.toLowerCase().replace(' ', '-')}`}>{task.status}</span>
                    <span className="task-date">{task.date}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel projects-panel">
              <div className="panel-heading">
                <div>
                  <h2>Your Projects</h2>
                  <p>Work across your projects.</p>
                </div>
                <button className="text-button" onClick={() => setActivePage('Projects')}>View all →</button>
              </div>

              <div className="project-item">
                <div className="project-icon purple-project">W</div>
                <div className="project-details">
                  <strong>Website Development</strong>
                  <span>8 tasks · Updated today</span>
                  <div className="progress-track"><div className="progress-fill purple-fill" /></div>
                </div>
                <span className="project-percent">70%</span>
              </div>

              <div className="project-item">
                <div className="project-icon blue-project">T</div>
                <div className="project-details">
                  <strong>TaskFlow</strong>
                  <span>12 tasks · Updated yesterday</span>
                  <div className="progress-track"><div className="progress-fill blue-fill" /></div>
                </div>
                <span className="project-percent">45%</span>
              </div>

              <button className="create-project" onClick={() => window.alert('Project creation will be connected soon.')}>
                ＋ Create new project
              </button>
            </section>
          </div>

          <footer className="dashboard-footer">
            <span>TaskFlow © 2026</span>
            <span>Stay focused. Get things done.</span>
          </footer>
        </section>
      </main>
    </div>
  )
}

export default App

import { useMemo, useState } from 'react'
import {
  FiPlus,
  FiList,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiInbox,
  FiSearch,
  FiAlertCircle,
} from 'react-icons/fi'
import { useTasks } from '../hooks/useTasks.js'
import Navbar from '../components/Navbar.jsx'
import StatsCard from '../components/StatsCard.jsx'
import FilterBar from '../components/FilterBar.jsx'
import SortDropdown from '../components/SortDropdown.jsx'
import TaskList from '../components/TaskList.jsx'
import TaskFormModal from '../components/TaskFormModal.jsx'
import DeleteConfirmationModal from '../components/DeleteConfirmationModal.jsx'
import EmptyState from '../components/EmptyState.jsx'
import LoadingSpinner from '../components/LoadingSpinner.jsx'

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 }

function isOverdue(task) {
  return !task.completed && task.due_date && new Date(task.due_date).getTime() < Date.now()
}

export default function DashboardPage() {
  const { tasks, loading, error, addTask, editTask, removeTask, toggleComplete } = useTasks()

  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [selectedTask, setSelectedTask] = useState(null)
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((t) => t.completed).length
    const overdue = tasks.filter(isOverdue).length
    return { total, completed, active: total - completed, overdue }
  }, [tasks])

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    let list = tasks.filter((task) => {
      if (filter === 'active' && task.completed) return false
      if (filter === 'completed' && !task.completed) return false
      if (filter === 'overdue' && !isOverdue(task)) return false
      return true
    })

    if (query) {
      list = list.filter((task) => {
        const title = (task.title || '').toLowerCase()
        const desc = (task.description || '').toLowerCase()
        return title.includes(query) || desc.includes(query)
      })
    }

    const sorted = [...list]
    sorted.sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at)
        case 'due': {
          const da = a.due_date ? new Date(a.due_date).getTime() : Infinity
          const db = b.due_date ? new Date(b.due_date).getTime() : Infinity
          return da - db
        }
        case 'priority':
          return (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3)
        case 'newest':
        default:
          return new Date(b.created_at) - new Date(a.created_at)
      }
    })
    return sorted
  }, [tasks, filter, searchQuery, sort])

  const isFiltering = searchQuery.trim() !== '' || filter !== 'all'

  function openAddModal() {
    setModalMode('add')
    setSelectedTask(null)
    setModalOpen(true)
  }

  function openEditModal(task) {
    setModalMode('edit')
    setSelectedTask(task)
    setModalOpen(true)
  }

  function closeModal() {
    if (saving) return
    setModalOpen(false)
    setSelectedTask(null)
  }

  async function handleSave(formValues) {
    setSaving(true)
    try {
      if (modalMode === 'edit' && selectedTask) {
        await editTask(selectedTask.id, formValues)
      } else {
        await addTask(formValues)
      }
      setModalOpen(false)
      setSelectedTask(null)
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await removeTask(deleteTarget.id)
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  function renderContent() {
    if (loading) {
      return (
        <div className="py-20">
          <LoadingSpinner label="Loading your tasks…" size="lg" />
        </div>
      )
    }

    if (tasks.length === 0) {
      return (
        <EmptyState
          icon={FiInbox}
          title="No tasks yet"
          message="Create your first task to get started."
          actionLabel="Add Task"
          onAction={openAddModal}
        />
      )
    }

    if (visibleTasks.length === 0) {
      return (
        <EmptyState
          icon={FiSearch}
          title="Nothing here"
          message="No tasks match your search."
        />
      )
    }

    return (
      <TaskList
        tasks={visibleTasks}
        onToggleComplete={toggleComplete}
        onEdit={openEditModal}
        onDelete={(task) => setDeleteTarget(task)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-12">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
              Your Tasks
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Stay on top of what matters.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950"
          >
            <FiPlus className="h-4 w-4" aria-hidden="true" />
            Add Task
          </button>
        </div>

        {/* Stats */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard label="Total" value={stats.total} icon={FiList} accent="brand" />
          <StatsCard label="Completed" value={stats.completed} icon={FiCheckCircle} accent="green" />
          <StatsCard label="Active" value={stats.active} icon={FiClock} accent="amber" />
          <StatsCard label="Overdue" value={stats.overdue} icon={FiAlertTriangle} accent="red" />
        </div>

        {/* Controls */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="sm:flex-1">
            <FilterBar active={filter} onChange={setFilter} />
          </div>
          <div className="sm:w-48">
            <SortDropdown value={sort} onChange={setSort} />
          </div>
        </div>

        {/* Error */}
        {error ? (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Something went wrong while loading your tasks. Please try again.
            </span>
          </div>
        ) : null}

        {renderContent()}
      </main>

      <TaskFormModal
        open={modalOpen}
        mode={modalMode}
        initialTask={selectedTask}
        onSave={handleSave}
        onClose={closeModal}
        saving={saving}
      />

      <DeleteConfirmationModal
        open={Boolean(deleteTarget)}
        task={deleteTarget}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null)
        }}
        deleting={deleting}
      />
    </div>
  )
}

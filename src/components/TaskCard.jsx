import { FiEdit2, FiTrash2, FiCheck, FiCalendar } from 'react-icons/fi'

const PRIORITY_STYLES = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
}

function formatDate(iso) {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const hasTime = d.getHours() !== 0 || d.getMinutes() !== 0
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...(hasTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  })
}

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }) {
  const priority = task.priority || 'medium'
  const completed = !!task.completed
  const dueLabel = formatDate(task.due_date)
  const isOverdue =
    !completed &&
    task.due_date &&
    !Number.isNaN(new Date(task.due_date).getTime()) &&
    new Date(task.due_date).getTime() < Date.now()

  return (
    <div
      className={`group relative flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-soft transition dark:border-gray-800 dark:bg-gray-900 ${
        completed ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-pressed={completed}
          aria-label={completed ? 'Mark as not complete' : 'Mark as complete'}
          className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border transition focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 dark:focus:ring-offset-gray-900 ${
            completed
              ? 'border-brand-600 bg-brand-600 text-white'
              : 'border-gray-300 bg-white hover:border-brand-500 dark:border-gray-600 dark:bg-gray-800'
          }`}
        >
          {completed ? <FiCheck className="h-3.5 w-3.5" /> : null}
        </button>

        <div className="min-w-0 flex-1">
          <h3
            className={`break-words text-sm font-semibold text-gray-900 dark:text-gray-100 ${
              completed ? 'line-through text-gray-400 dark:text-gray-500' : ''
            }`}
          >
            {task.title}
          </h3>
          {task.description ? (
            <p className="mt-1 break-words text-sm text-gray-500 dark:text-gray-400">
              {task.description}
            </p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${PRIORITY_STYLES[priority]}`}
            >
              {priority}
            </span>
            {dueLabel ? (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  isOverdue
                    ? 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                }`}
              >
                <FiCalendar className="h-3 w-3" aria-hidden="true" />
                {dueLabel}
                {isOverdue ? <span className="sr-only"> (overdue)</span> : null}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label="Edit task"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:hover:bg-gray-800"
          >
            <FiEdit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label="Delete task"
            className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 dark:hover:bg-red-900/30"
          >
            <FiTrash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

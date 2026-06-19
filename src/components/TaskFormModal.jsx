import { useEffect, useRef, useState } from 'react'
import { FiX } from 'react-icons/fi'

const TITLE_MAX = 100
const DESC_MAX = 1000

// Convert an ISO string to a value usable by <input type="datetime-local">
function isoToLocalInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`
}

export default function TaskFormModal({
  open,
  mode = 'add',
  initialTask,
  onSave,
  onClose,
  saving,
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [errors, setErrors] = useState({})
  const titleRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setTitle(initialTask?.title || '')
    setDescription(initialTask?.description || '')
    setDueDate(isoToLocalInput(initialTask?.due_date))
    setPriority(initialTask?.priority || 'medium')
    setErrors({})
  }, [open, initialTask])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const t = setTimeout(() => titleRef.current?.focus(), 0)
    return () => {
      document.removeEventListener('keydown', onKey)
      clearTimeout(t)
    }
  }, [open, onClose])

  if (!open) return null

  const validate = () => {
    const next = {}
    const trimmed = title.trim()
    if (!trimmed) next.title = 'Title is required.'
    else if (trimmed.length > TITLE_MAX)
      next.title = `Title must be ${TITLE_MAX} characters or fewer.`
    if (description.length > DESC_MAX)
      next.description = `Description must be ${DESC_MAX} characters or fewer.`
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (saving) return
    if (!validate()) return
    let due_date = null
    if (dueDate) {
      const d = new Date(dueDate)
      if (!Number.isNaN(d.getTime())) due_date = d.toISOString()
    }
    onSave({
      title: title.trim(),
      description: description.trim(),
      due_date,
      priority,
    })
  }

  const inputBase =
    'w-full rounded-xl border bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-gray-800 dark:text-gray-100'
  const borderOk = 'border-gray-200 dark:border-gray-700'
  const borderErr = 'border-red-400 dark:border-red-500'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-title"
    >
      <div
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-soft dark:bg-gray-900 sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="task-form-title"
            className="text-lg font-semibold text-gray-900 dark:text-gray-100"
          >
            {mode === 'edit' ? 'Edit Task' : 'Add Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:hover:bg-gray-800"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="task-title"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Title
            </label>
            <input
              id="task-title"
              ref={titleRef}
              type="text"
              value={title}
              maxLength={TITLE_MAX}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs doing?"
              aria-invalid={!!errors.title}
              className={`${inputBase} ${errors.title ? borderErr : borderOk}`}
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.title ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.title}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-gray-400">
                {title.length}/{TITLE_MAX}
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="task-desc"
              className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
            >
              Description
            </label>
            <textarea
              id="task-desc"
              value={description}
              maxLength={DESC_MAX}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details (optional)"
              aria-invalid={!!errors.description}
              className={`${inputBase} resize-none ${
                errors.description ? borderErr : borderOk
              }`}
            />
            <div className="mt-1 flex items-center justify-between">
              {errors.description ? (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors.description}
                </p>
              ) : (
                <span />
              )}
              <span className="text-xs text-gray-400">
                {description.length}/{DESC_MAX}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Due Date
              </label>
              <input
                id="task-due"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`${inputBase} ${borderOk}`}
              />
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                Priority
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`${inputBase} ${borderOk}`}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-brand-500 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-gray-900"
            >
              {saving ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              ) : null}
              {saving
                ? 'Saving...'
                : mode === 'edit'
                ? 'Save Changes'
                : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

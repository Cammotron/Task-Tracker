import { FiInbox } from 'react-icons/fi'

export default function EmptyState({ title, message, icon, actionLabel, onAction }) {
  const Icon = icon || FiInbox

  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 shadow-soft dark:bg-gray-800 dark:text-brand-400">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>
      {title ? (
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
      ) : null}
      {message ? (
        <p className="mt-1.5 max-w-sm text-sm text-gray-500 dark:text-gray-400">
          {message}
        </p>
      ) : null}
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white shadow-soft transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  )
}

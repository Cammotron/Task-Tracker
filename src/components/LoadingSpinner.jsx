export default function LoadingSpinner({ label, size = 'md' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-2',
    lg: 'h-12 w-12 border-4',
  }
  const spinnerSize = sizes[size] || sizes.md

  return (
    <div
      className="flex flex-col items-center justify-center gap-3"
      role="status"
      aria-live="polite"
    >
      <div
        className={`${spinnerSize} animate-spin rounded-full border-brand-200 border-t-brand-600 dark:border-gray-700 dark:border-t-brand-400`}
      />
      {label ? (
        <span className="text-sm text-gray-600 dark:text-gray-300">{label}</span>
      ) : null}
      <span className="sr-only">{label || 'Loading'}</span>
    </div>
  )
}

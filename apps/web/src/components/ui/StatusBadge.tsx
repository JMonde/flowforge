interface StatusBadgeProps {
  status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const statusStyles: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    deployed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    running: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
    stopped: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    error: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  }

  const statusIcons: Record<string, string> = {
    draft: '📝',
    deployed: '✅',
    running: '▶️',
    stopped: '⏸️',
    error: '❌',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
        statusStyles[status] || statusStyles.draft
      }`}
    >
      <span>{statusIcons[status] || '📝'}</span>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

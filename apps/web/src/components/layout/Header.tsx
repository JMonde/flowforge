'use client'

interface HeaderProps {
  title: string
  onTitleChange?: (title: string) => void
  onSave?: () => void
}

export function Header({ title, onTitleChange, onSave }: HeaderProps) {
  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <a href="/" className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            FlowForge
          </a>
          {onTitleChange ? (
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-xl font-semibold bg-transparent border-b border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 outline-none px-2 py-1"
            />
          ) : (
            <h1 className="text-xl font-semibold">{title}</h1>
          )}
        </div>

        <nav className="flex items-center gap-6">
          <a href="/builder" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Builder
          </a>
          <a href="/pipelines" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Pipelines
          </a>
          <a href="/dashboard" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
            Dashboard
          </a>
        </nav>

        <div className="flex items-center gap-4">
          {onSave && (
            <button
              onClick={onSave}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Save Pipeline
            </button>
          )}
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
            D
          </div>
        </div>
      </div>
    </header>
  )
}

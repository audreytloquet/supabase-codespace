import { useState } from 'react'

// A date saved as "2026-12-05" shown as "5 Dec".
function formatDue(due) {
  if (!due) return ''
  const [year, month, day] = due.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
  })
}

// Today's date in the same "2026-12-05" shape, so dates can be compared as text.
function todayKey() {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

export default function TodoItem({ todo, onToggle, onDelete, onSave }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(todo.title)
  const [project, setProject] = useState(todo.project ?? '')
  const [due, setDue] = useState(todo.due_date ?? '')

  function startEditing() {
    setTitle(todo.title)
    setProject(todo.project ?? '')
    setDue(todo.due_date ?? '')
    setEditing(true)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const nextTitle = title.trim()
    if (!nextTitle) return
    const saved = await onSave(todo, nextTitle, project.trim(), due)
    if (saved !== false) setEditing(false)
  }

  const dueLabel = formatDue(todo.due_date)
  const overdue = todo.due_date && !todo.done && todo.due_date < todayKey()
  const dueToday = todo.due_date && !todo.done && todo.due_date === todayKey()

  if (editing) {
    return (
      <li className="px-4 py-3">
        <form onSubmit={handleSubmit} className="space-y-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            aria-label="Todo text"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={project}
              onChange={(e) => setProject(e.target.value)}
              placeholder="Project or class (optional)"
              list="projects"
              aria-label="Project or class"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <input
              type="date"
              value={due}
              onChange={(e) => setDue(e.target.value)}
              aria-label="Due date (optional)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <button className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700">
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo)}
        className="size-5 accent-indigo-600"
      />
      <div className="min-w-0 flex-1">
        <span className={`block ${todo.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
          {todo.title}
        </span>
        {dueLabel && (
          <span
            className={`text-xs ${
              overdue ? 'font-medium text-red-600' : dueToday ? 'font-medium text-purple-600' : 'text-slate-500'
            }`}
          >
            Due {dueLabel}
            {overdue ? ' · overdue' : dueToday ? ' · today' : ''}
          </span>
        )}
      </div>
      {todo.project && (
        <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-700">
          {todo.project}
        </span>
      )}
      <button
        onClick={startEditing}
        className="text-sm text-slate-400 hover:text-indigo-600"
        aria-label={`Edit ${todo.title}`}
      >
        Edit
      </button>
      <button
        onClick={() => onDelete(todo)}
        className="text-sm text-slate-400 hover:text-red-600"
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </button>
    </li>
  )
}

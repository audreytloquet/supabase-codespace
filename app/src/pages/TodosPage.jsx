import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header.jsx'
import TodoItem from '../components/TodoItem.jsx'
import { listTodos, addTodo, updateTodo, deleteTodo } from '../lib/todos.js'
import { useUser } from '../lib/auth.jsx'

export default function TodosPage() {
  const user = useUser()
  const [todos, setTodos] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [newProject, setNewProject] = useState('')
  const [newDue, setNewDue] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Start again whenever the signed-in person changes, so nobody ever sees
  // someone else's list.
  useEffect(() => {
    let current = true
    setLoading(true)
    setError('')
    listTodos()
      .then((rows) => {
        if (current) setTodos(rows)
      })
      .catch(() => {
        if (current) setError("We couldn't load your todos. Try reloading the page.")
      })
      .finally(() => {
        if (current) setLoading(false)
      })
    return () => {
      current = false
    }
  }, [user?.id])

  async function handleAdd(e) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setError('')
    try {
      const todo = await addTodo(title, newProject.trim(), newDue)
      setTodos([...todos, todo])
      setNewTitle('')
      setNewProject('')
      setNewDue('')
    } catch {
      setError("We couldn't save that todo. Try again.")
    }
  }

  async function handleToggle(todo) {
    setError('')
    try {
      await updateTodo(todo.id, { done: !todo.done })
      setTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))
    } catch {
      setError("We couldn't update that todo. Try again.")
    }
  }

  async function handleSave(todo, title, project, dueDate) {
    setError('')
    try {
      const due_date = dueDate || null
      await updateTodo(todo.id, { title, project, due_date })
      setTodos(todos.map((t) => (t.id === todo.id ? { ...t, title, project, due_date } : t)))
      return true
    } catch {
      setError("We couldn't save your changes. Try again.")
      return false
    }
  }

  async function handleDelete(todo) {
    setError('')
    try {
      await deleteTodo(todo.id)
      setTodos(todos.filter((t) => t.id !== todo.id))
    } catch {
      setError("We couldn't delete that todo. Try again.")
    }
  }

  const left = todos.filter((t) => !t.done).length

  const projects = [...new Set(todos.map((t) => t.project).filter(Boolean))].sort((a, b) =>
    a.localeCompare(b),
  )

  const shown = useMemo(() => {
    if (sortBy !== 'project') return todos
    return [...todos].sort((a, b) => {
      const pa = (a.project ?? '').toLowerCase()
      const pb = (b.project ?? '').toLowerCase()
      if (pa !== pb) {
        if (!pa) return 1
        if (!pb) return -1
        return pa.localeCompare(pb)
      }
      return (a.created_at ?? '').localeCompare(b.created_at ?? '')
    })
  }, [todos, sortBy])

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-md">
        <Header />

        <h1 className="mb-6 text-3xl font-bold text-slate-900">My Todos</h1>

        <form onSubmit={handleAdd} className="mb-4 space-y-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What needs doing?"
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex flex-wrap gap-2">
            <input
              value={newProject}
              onChange={(e) => setNewProject(e.target.value)}
              placeholder="Project or class (optional)"
              list="projects"
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
            <datalist id="projects">
              {projects.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
            <input
              type="date"
              value={newDue}
              onChange={(e) => setNewDue(e.target.value)}
              aria-label="Due date (optional)"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-indigo-500 focus:outline-none"
            />
            <button className="rounded-lg bg-purple-600 px-4 py-2 font-medium text-white hover:bg-purple-700">
              Add
            </button>
          </div>
        </form>

        {error && (
          <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        {todos.length > 0 && (
          <div className="mb-3 flex items-center justify-end gap-2 text-sm text-slate-600">
            <label htmlFor="sort">Sort by</label>
            <select
              id="sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-800"
            >
              <option value="newest">Newest first</option>
              <option value="project">Project / class</option>
            </select>
          </div>
        )}

        {loading ? (
          <p className="rounded-lg bg-white px-4 py-8 text-center text-slate-500">Loading your todos…</p>
        ) : todos.length === 0 ? (
          <p className="rounded-lg bg-white px-4 py-8 text-center text-slate-500">
            Nothing to do yet. Add your first todo above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg bg-white shadow-sm">
            {shown.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onSave={handleSave}
              />
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <p className="mt-3 text-sm text-slate-500">
            {left} {left === 1 ? 'thing' : 'things'} left to do
          </p>
        )}
      </div>
    </main>
  )
}

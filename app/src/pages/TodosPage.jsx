import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header.jsx'
import TodoItem from '../components/TodoItem.jsx'
import { listTodos, addTodo, updateTodo, deleteTodo } from '../lib/todos.js'

export default function TodosPage() {
  const [todos, setTodos] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [newProject, setNewProject] = useState('')
  const [newDue, setNewDue] = useState('')
  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    listTodos().then(setTodos)
  }, [])

  async function handleAdd(e) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    const todo = await addTodo(title, newProject.trim(), newDue)
    setTodos([...todos, todo])
    setNewTitle('')
    setNewProject('')
    setNewDue('')
  }

  async function handleToggle(todo) {
    await updateTodo(todo.id, { done: !todo.done })
    setTodos(todos.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)))
  }

  async function handleSave(todo, title, project, dueDate) {
    await updateTodo(todo.id, { title, project, due_date: dueDate })
    setTodos(todos.map((t) => (t.id === todo.id ? { ...t, title, project, due_date: dueDate } : t)))
  }

  async function handleDelete(todo) {
    await deleteTodo(todo.id)
    setTodos(todos.filter((t) => t.id !== todo.id))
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

        {todos.length === 0 ? (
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

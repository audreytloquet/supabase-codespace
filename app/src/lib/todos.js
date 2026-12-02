// Where the todos are kept: the `todos` table in Supabase.
//
// The database fills in which user a todo belongs to, so these functions
// never send a user id, and they only ever get back the signed-in person's
// own rows (the table's row level security rules look after that).

import { supabase } from './supabase.js'

export async function listTodos() {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

export async function addTodo(title, project = '', dueDate = '') {
  const { data, error } = await supabase
    .from('todos')
    .insert({ title, project, due_date: dueDate || null })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateTodo(id, changes) {
  const { error } = await supabase.from('todos').update(changes).eq('id', id)
  if (error) throw error
}

export async function deleteTodo(id) {
  const { error } = await supabase.from('todos').delete().eq('id', id)
  if (error) throw error
}

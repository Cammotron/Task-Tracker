import { supabase } from './supabaseClient.js'

/**
 * Fetch all tasks for a given user, newest first.
 * @param {string} userId - auth user UUID
 * @returns {Promise<Array>} array of task rows
 */
export async function getTasks(userId) {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

/**
 * Create a new task.
 * @param {{ user_id: string, title: string, description?: string,
 *   due_date?: string|null, priority?: string, completed?: boolean }} task
 * @returns {Promise<Object>} the created task row
 */
export async function createTask(task) {
  const { data, error } = await supabase
    .from('tasks')
    .insert(task)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Update an existing task. Always stamps updated_at.
 * @param {string} id - task UUID
 * @param {Object} updates - partial columns to update
 * @returns {Promise<Object>} the updated task row
 */
export async function updateTask(id, updates) {
  const { data, error } = await supabase
    .from('tasks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Delete a task.
 * @param {string} id - task UUID
 * @returns {Promise<boolean>} true on success
 */
export async function deleteTask(id) {
  const { error } = await supabase.from('tasks').delete().eq('id', id)

  if (error) throw error
  return true
}

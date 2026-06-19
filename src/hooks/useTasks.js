import { useState, useEffect, useCallback } from 'react'
import { useAuth } from './useAuth.js'
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskService.js'

/**
 * Manages task state, CRUD, and loading/error handling for the dashboard.
 *
 * @returns {{
 *   tasks: Array,
 *   loading: boolean,
 *   error: string|null,
 *   addTask: (taskInput: Object) => Promise<Object>,
 *   editTask: (id: string, updates: Object) => Promise<Object>,
 *   removeTask: (id: string) => Promise<void>,
 *   toggleComplete: (id: string) => Promise<Object|void>,
 *   refresh: () => Promise<void>,
 * }}
 */
export function useTasks() {
  const { user } = useAuth()
  const userId = user?.id ?? null

  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    if (!userId) {
      setTasks([])
      setLoading(false)
      setError(null)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await getTasks(userId)
      setTasks(data)
    } catch (err) {
      console.error('[useTasks] failed to load tasks:', err)
      setError('Could not load your tasks. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  // Load on mount and whenever the logged-in user changes.
  useEffect(() => {
    load()
  }, [load])

  const refresh = useCallback(async () => {
    await load()
  }, [load])

  const addTask = useCallback(
    async (taskInput) => {
      if (!userId) {
        setError('You must be signed in to add a task.')
        return undefined
      }

      setError(null)
      try {
        const payload = {
          title: '',
          description: '',
          due_date: null,
          priority: 'medium',
          completed: false,
          ...taskInput,
          user_id: userId,
        }
        const created = await createTask(payload)
        setTasks((prev) => [created, ...prev])
        return created
      } catch (err) {
        console.error('[useTasks] failed to create task:', err)
        setError('Could not create the task. Please try again.')
        return undefined
      }
    },
    [userId]
  )

  const editTask = useCallback(async (id, updates) => {
    setError(null)
    try {
      const updated = await updateTask(id, updates)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
      return updated
    } catch (err) {
      console.error('[useTasks] failed to update task:', err)
      setError('Could not update the task. Please try again.')
      return undefined
    }
  }, [])

  const removeTask = useCallback(async (id) => {
    setError(null)
    // Optimistically remove, restore on failure.
    let snapshot
    setTasks((prev) => {
      snapshot = prev
      return prev.filter((t) => t.id !== id)
    })
    try {
      await deleteTask(id)
    } catch (err) {
      console.error('[useTasks] failed to delete task:', err)
      if (snapshot) setTasks(snapshot)
      setError('Could not delete the task. Please try again.')
    }
  }, [])

  const toggleComplete = useCallback(
    async (id) => {
      const current = tasks.find((t) => t.id === id)
      if (!current) return undefined
      return editTask(id, { completed: !current.completed })
    },
    [tasks, editTask]
  )

  return {
    tasks,
    loading,
    error,
    addTask,
    editTask,
    removeTask,
    toggleComplete,
    refresh,
  }
}

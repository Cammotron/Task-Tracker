import { supabase } from './supabaseClient.js'

/**
 * Auth service — thin, throw-safe wrappers around supabase auth.
 * Every function resolves to a `{ data, error }` shape so callers never
 * have to wrap calls in try/catch.
 */

export async function signUp(email, password) {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password })
    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

export async function signIn(email, password) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut()
    return { data: null, error }
  } catch (error) {
    return { data: null, error }
  }
}

export async function getSession() {
  try {
    const { data, error } = await supabase.auth.getSession()
    return { data, error }
  } catch (error) {
    return { data: null, error }
  }
}

/**
 * Subscribe to auth state changes.
 * @param {(event: string, session: object|null) => void} callback
 * @returns the supabase subscription object (call `.unsubscribe()` to clean up).
 */
export function onAuthStateChange(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })
  return subscription
}

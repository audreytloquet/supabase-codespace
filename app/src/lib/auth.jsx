// Signing in and out, with real accounts.
//
// Supabase keeps track of who is signed in (in the browser's storage). This
// file wraps that in a small provider so every page can ask "who is signed
// in?" with useUser(): undefined while we are still checking, null when
// nobody is signed in, or the person's account.

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const UserContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>
}

export function useUser() {
  return useContext(UserContext)
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return { needsEmailConfirm: !data.session }
}

export async function signIn(email, password) {
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Turns Supabase's technical message into one plain sentence.
export function describeAuthError(error) {
  const message = (error?.message ?? '').toLowerCase()

  if (message.includes('invalid login credentials')) {
    return "That email and password don't match. Try again."
  }
  if (message.includes('already registered') || message.includes('already been registered')) {
    return 'That email already has an account. Sign in instead.'
  }
  if (message.includes('password should be') || message.includes('password is too short')) {
    return 'Your password needs at least 6 characters.'
  }
  if (message.includes('unable to validate email') || message.includes('invalid email')) {
    return "That email address doesn't look right."
  }
  if (message.includes('email not confirmed')) {
    return 'Please confirm your email address first, then sign in.'
  }
  if (message.includes('rate limit') || message.includes('too many')) {
    return 'Too many tries for now. Wait a minute and try again.'
  }
  return 'Something went wrong. Please try again.'
}

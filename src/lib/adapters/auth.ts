import type { Session } from '../../types'
import { getSupabase } from './supabase'

export function demoSession(name: string): Session {
  return { mode: 'demo', name: name.trim() || 'Pilot colleague', userId: 'demo' }
}

export async function liveSession(): Promise<Session | null> {
  const client = getSupabase()
  if (!client) return null
  const { data } = await client.auth.getSession()
  const user = data.session?.user
  if (!user) return null
  return { mode: 'supabase', name: user.email || 'Signed in', userId: user.id }
}

export async function sendMagicLink(email: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const client = getSupabase()
  if (!client) {
    return { ok: false, reason: 'Live sign-in is off. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild.' }
  }
  const { error } = await client.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin },
  })
  if (error) return { ok: false, reason: error.message }
  return { ok: true }
}

export async function signOutLive(): Promise<void> {
  const client = getSupabase()
  if (!client) return
  await client.auth.signOut()
}

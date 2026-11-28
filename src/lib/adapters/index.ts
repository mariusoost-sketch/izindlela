/**
 * Host seams. The screens talk to these modules and not to a vendor SDK directly.
 *
 * auth    — demo session, or Supabase magic link when env is set
 * store   — browser, same-origin Postgres, or Supabase PostgREST
 * llm     — bring-your-own-key through the same-origin or worker proxy
 * jobs    — named jobs a cron host can attach later; demo mode does not run them
 */
export { demoSession, liveSession, sendMagicLink, signOutLive } from './auth'
export { listJobs } from './jobs'
export { proxyUrl, runSensing, sensingPrompt } from './llm'
export { pullDocument, pushDocument, readHealth } from './store'
export { supabaseConfigured } from './supabase'

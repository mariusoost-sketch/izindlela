export type JobStatus = 'not-scheduled' | 'declared'

export type ScheduledJob = {
  id: string
  name: string
  cadence: string
  status: JobStatus
  note: string
}

/** Demo mode declares the jobs and does not run them. A later host can attach cron to these ids. */
export function listJobs(storage: 'off' | 'postgres' | 'supabase' | 'static'): ScheduledJob[] {
  const declared = storage === 'postgres' || storage === 'supabase'
  return [
    {
      id: 'refresh-wdi',
      name: 'Refresh the World Bank series',
      cadence: 'Weekly',
      status: declared ? 'declared' : 'not-scheduled',
      note: declared
        ? 'A database is configured. Nothing in this pilot runs the job on a clock yet.'
        : 'Demo mode has no worker. The browser fetches the series when the Scan page opens.',
    },
    {
      id: 'scan-digest',
      name: 'Signal scout digest',
      cadence: 'Weekly',
      status: 'not-scheduled',
      note: 'A worker would draft evidence for a person to accept. It would not publish a forecast. No worker is attached.',
    },
    {
      id: 'claims-review',
      name: 'Claims review reminder',
      cadence: 'Every six months',
      status: 'not-scheduled',
      note: 'A person reopens the ledger. An agent may prepare the pack. The agent does not close the claim.',
    },
  ]
}

import * as React from 'react'

import {
  COMPANY,
  DEMO_NOW,
  DEMO_OWNER_ID,
  JOBS,
  type EmployerJob,
} from './data'

/**
 * Employer job store.
 *
 * The ledger and the create composer are separate routes, so they share this
 * module-level store instead of two independent `useState` seeds. A created
 * posting survives client-side navigation and shows up in the ledger
 * immediately; a hard reload returns to the seed set.
 *
 * Seams:
 *   create   → POST /api/jobs/create (always returns DRAFT)
 *   publish  → POST /api/jobs/{id}/publish when "Publish now" is chosen
 *   close    → POST /api/jobs/{id}/close
 *   delete   → DELETE /api/jobs/{id} (soft delete)
 */

/** `CreateJobRequest` fields; the service fills identity, company, and time. */
export type NewEmployerJob = Omit<
  EmployerJob,
  | 'id'
  | 'companyId'
  | 'postedByOwnerId'
  | 'company'
  | 'status'
  | 'viewCount'
  | 'applicationCount'
  | 'publishedAt'
  | 'closedAt'
  | 'createdAt'
  | 'updatedAt'
>

/** One-shot hand-off from the composer to the ledger. */
export interface CreatedJobRouteState {
  createdJobId: number
}

type Listener = () => void

let jobs: EmployerJob[] = [...JOBS]
let nextJobId = Math.max(...JOBS.map((job) => job.id)) + 1
const listeners = new Set<Listener>()

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function snapshot() {
  return jobs
}

function commit(next: EmployerJob[]) {
  jobs = next
  for (const listener of listeners) listener()
}

export function useEmployerJobs() {
  return React.useSyncExternalStore(subscribe, snapshot)
}

export function addEmployerJob(draft: NewEmployerJob, publish: boolean) {
  const job: EmployerJob = {
    ...draft,
    id: nextJobId++,
    companyId: COMPANY.id,
    postedByOwnerId: DEMO_OWNER_ID,
    company: COMPANY,
    status: publish ? 'ACTIVE' : 'DRAFT',
    viewCount: 0,
    applicationCount: 0,
    publishedAt: publish ? DEMO_NOW : null,
    closedAt: null,
    createdAt: DEMO_NOW,
    updatedAt: DEMO_NOW,
  }

  commit([job, ...jobs])
  return job
}

export function publishEmployerJob(jobId: number) {
  commit(
    jobs.map((job) =>
      job.id === jobId && job.status === 'DRAFT'
        ? {
            ...job,
            status: 'ACTIVE',
            publishedAt: job.publishedAt ?? DEMO_NOW,
            closedAt: null,
            updatedAt: DEMO_NOW,
          }
        : job,
    ),
  )
}

export function closeEmployerJob(jobId: number) {
  commit(
    jobs.map((job) =>
      job.id === jobId && job.status === 'ACTIVE'
        ? { ...job, status: 'CLOSED', closedAt: DEMO_NOW, updatedAt: DEMO_NOW }
        : job,
    ),
  )
}

export function deleteEmployerJob(jobId: number) {
  commit(jobs.filter((job) => job.id !== jobId))
}

'use client'

import Link from 'next/link'
import { BatchJob } from '@/lib/types'

interface JobsListProps {
  jobs: BatchJob[]
}

export default function JobsList({ jobs }: JobsListProps) {
  if (jobs.length === 0) {
    return (
      <div className="px-6 py-8 text-center text-gray-500">
        No jobs found. Create your first batch job to get started.
      </div>
    )
  }

  return (
    <div className="divide-y divide-gray-200">
      {jobs.map((job) => (
        <Link
          key={job.id}
          href={`/jobs/${job.id}`}
          className="block px-6 py-4 hover:bg-gray-50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">
                {job.name}
              </h4>
              {job.description && (
                <p className="text-sm text-gray-500 mt-1">{job.description}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">Schedule: {job.schedule}</p>
            </div>
            <div className="flex items-center space-x-2">
              <span
                className={`px-2 py-1 text-xs rounded-full ${
                  job.enabled
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {job.enabled ? 'Active' : 'Inactive'}
              </span>
              <svg
                className="w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
}


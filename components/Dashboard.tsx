'use client'

import { useQuery } from '@tanstack/react-query'
import MetricCard from './MetricCard'
import JobsList from './JobsList'

async function fetchDashboardMetrics() {
  const res = await fetch('/api/analytics/dashboard')
  if (!res.ok) throw new Error('Failed to fetch dashboard metrics')
  return res.json()
}

async function fetchJobs() {
  const res = await fetch('/api/jobs?enabled=true')
  if (!res.ok) throw new Error('Failed to fetch jobs')
  return res.json()
}

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading, error: metricsError } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: fetchDashboardMetrics,
    refetchInterval: 30000, // Refresh every 30 seconds
  })

  const { data: jobs, isLoading: jobsLoading, error: jobsError } = useQuery({
    queryKey: ['jobs'],
    queryFn: fetchJobs,
    refetchInterval: 30000,
  })

  if (metricsLoading || jobsLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">Loading...</div>
      </div>
    )
  }

  if (metricsError || jobsError) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-red-600">
          Error loading data. Please check your database connection.
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Dashboard</h2>
        <p className="text-gray-600">
          Real-time monitoring of batch job performance and predictions
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard
          title="Total Jobs"
          value={metrics?.totalJobs || 0}
          subtitle={`Active: ${metrics?.activeJobs || 0}`}
          color="blue"
        />
        <MetricCard
          title="Slow Jobs"
          value={metrics?.slowJobs || 0}
          subtitle="Last 24 hours"
          color="red"
        />
        <MetricCard
          title="Success Rate"
          value={`${metrics?.successRate || 0}%`}
          subtitle={`${metrics?.successfulExecutions || 0} / ${metrics?.recentExecutions || 0}`}
          color="green"
        />
        <MetricCard
          title="Avg Duration"
          value={`${Math.round((metrics?.averageDuration || 0) / 60)}m`}
          subtitle="Last 24 hours"
          color="purple"
        />
      </div>

      {/* Jobs List */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Jobs</h3>
        </div>
        <JobsList jobs={jobs || []} />
      </div>
    </div>
  )
}


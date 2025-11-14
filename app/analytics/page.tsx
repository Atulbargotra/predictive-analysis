'use client'

import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

async function fetchDashboardMetrics() {
  const res = await fetch('/api/analytics/dashboard')
  if (!res.ok) throw new Error('Failed to fetch dashboard metrics')
  return res.json()
}

async function fetchJobs() {
  const res = await fetch('/api/jobs')
  if (!res.ok) throw new Error('Failed to fetch jobs')
  return res.json()
}

export default function AnalyticsPage() {
  const { data: metrics, isLoading: metricsLoading, error: metricsError } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: fetchDashboardMetrics,
    refetchInterval: 30000,
  })

  const { data: jobs, isLoading: jobsLoading, error: jobsError } = useQuery({
    queryKey: ['jobs'],
    queryFn: fetchJobs,
    refetchInterval: 30000,
  })

  if (metricsLoading || jobsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    )
  }

  if (metricsError || jobsError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-red-600">
            Error loading analytics data.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
            </div>
          </div>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Overview</h2>
          <p className="text-gray-600">
            Comprehensive analytics and insights for batch job performance
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              System Health Metrics
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Jobs</span>
                <span className="font-semibold">{metrics?.totalJobs || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Jobs</span>
                <span className="font-semibold">{metrics?.activeJobs || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Slow Jobs (24h)</span>
                <span className="font-semibold text-red-600">
                  {metrics?.slowJobs || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Success Rate</span>
                <span className="font-semibold">
                  {metrics?.successRate || 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg Duration</span>
                <span className="font-semibold">
                  {Math.round((metrics?.averageDuration || 0) / 60)}m
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Recent Executions (24h)</span>
                <span className="font-semibold">
                  {metrics?.recentExecutions || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Successful</span>
                <span className="font-semibold text-green-600">
                  {metrics?.successfulExecutions || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Failed</span>
                <span className="font-semibold text-red-600">
                  {metrics?.failedExecutions || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Job Status Distribution
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {jobs?.map((job: any) => (
              <Link
                key={job.id}
                href={`/jobs/${job.id}`}
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">{job.name}</h4>
                  <span
                    className={`px-2 py-1 text-xs rounded-full ${
                      job.enabled
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {job.enabled ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{job.schedule}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}


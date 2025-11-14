'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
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
import BaselineCard from './BaselineCard'
import PredictionCard from './PredictionCard'

async function fetchBaseline(jobId: string, windowType: string) {
  const res = await fetch(`/api/baselines/${jobId}?windowType=${windowType}`)
  if (!res.ok) return null
  return res.json()
}

async function recalculateBaseline(jobId: string, windowType: string) {
  const res = await fetch(
    `/api/baselines/${jobId}/recalculate?windowType=${windowType}`,
    { method: 'POST' }
  )
  if (!res.ok) throw new Error('Failed to recalculate baseline')
  return res.json()
}

async function generatePrediction(jobId: string, windowType: string) {
  const res = await fetch(
    `/api/predictions/${jobId}/current?windowType=${windowType}`,
    { method: 'POST' }
  )
  if (!res.ok) throw new Error('Failed to generate prediction')
  return res.json()
}

export default function JobDetail({ job }: { job: any }) {
  if (!job) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center text-gray-500">Job not found</div>
      </div>
    )
  }

  const [windowType, setWindowType] = useState<'daily' | 'weekly' | 'monthly'>(
    'weekly'
  )
  const queryClient = useQueryClient()

  const { data: baseline } = useQuery({
    queryKey: ['baseline', job.id, windowType],
    queryFn: () => fetchBaseline(job.id, windowType),
    enabled: !!job.id,
  })

  const recalculateMutation = useMutation({
    mutationFn: () => recalculateBaseline(job.id, windowType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['baseline', job.id] })
    },
  })

  const predictionMutation = useMutation({
    mutationFn: () => generatePrediction(job.id, windowType),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictions', job.id] })
    },
  })

  // Prepare chart data
  const chartData =
    job.executions
      ?.filter((e: any) => e.status === 'success' && e.duration)
      .slice(0, 30)
      .reverse()
      .map((e: any) => ({
        time: new Date(e.startTime).toLocaleDateString(),
        duration: Math.round(e.duration / 60), // Convert to minutes
        baseline: baseline ? Math.round(baseline.baselineDuration / 60) : null,
      })) || []

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Job Info */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{job.name}</h2>
            {job.description && (
              <p className="text-gray-600 mt-1">{job.description}</p>
            )}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              job.enabled
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}
          >
            {job.enabled ? 'Active' : 'Inactive'}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Schedule:</span>
            <p className="font-medium">{job.schedule}</p>
          </div>
          <div>
            <span className="text-gray-500">Total Executions:</span>
            <p className="font-medium">{job.executions?.length || 0}</p>
          </div>
          <div>
            <span className="text-gray-500">Created:</span>
            <p className="font-medium">
              {job.createdAt
                ? new Date(job.createdAt).toLocaleDateString()
                : '-'}
            </p>
          </div>
          <div>
            <span className="text-gray-500">Last Updated:</span>
            <p className="font-medium">
              {job.updatedAt
                ? new Date(job.updatedAt).toLocaleDateString()
                : '-'}
            </p>
          </div>
        </div>
      </div>

      {/* Baseline and Prediction Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <BaselineCard
          baseline={baseline}
          windowType={windowType}
          onWindowTypeChange={setWindowType}
          onRecalculate={() => recalculateMutation.mutate()}
          isLoading={recalculateMutation.isPending}
        />
        <PredictionCard
          jobId={job.id}
          baseline={baseline}
          windowType={windowType}
          onPredict={() => predictionMutation.mutate()}
          isLoading={predictionMutation.isPending}
        />
      </div>

      {/* Execution History Chart */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Execution Duration History
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" />
            <YAxis label={{ value: 'Duration (minutes)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="duration"
              stroke="#0ea5e9"
              strokeWidth={2}
              name="Duration (min)"
            />
            {baseline && (
              <Line
                type="monotone"
                dataKey="baseline"
                stroke="#10b981"
                strokeDasharray="5 5"
                name="Baseline"
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}


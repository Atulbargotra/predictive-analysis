'use client'

import { useQuery } from '@tanstack/react-query'

async function fetchPredictions(jobId: string) {
  const res = await fetch(`/api/predictions/${jobId}?limit=1`)
  if (!res.ok) return null
  const data = await res.json()
  return data[0] || null
}

interface PredictionCardProps {
  jobId: string
  baseline: any
  windowType: string
  onPredict: () => void
  isLoading: boolean
}

export default function PredictionCard({
  jobId,
  baseline,
  windowType,
  onPredict,
  isLoading,
}: PredictionCardProps) {
  const { data: latestPrediction } = useQuery({
    queryKey: ['predictions', jobId],
    queryFn: () => fetchPredictions(jobId),
    enabled: !!jobId,
    refetchInterval: 60000, // Refresh every minute
  })

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Prediction</h3>
        <button
          onClick={onPredict}
          disabled={isLoading || !baseline}
          className="px-4 py-1 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700 disabled:opacity-50"
        >
          {isLoading ? 'Predicting...' : 'Generate Prediction'}
        </button>
      </div>

      {latestPrediction ? (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-lg ${
              latestPrediction.isSlow
                ? 'bg-red-50 border border-red-200'
                : 'bg-green-50 border border-green-200'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-gray-700">
                Predicted Duration
              </p>
              {latestPrediction.isSlow && (
                <span className="px-2 py-1 bg-red-600 text-white text-xs rounded-full">
                  SLOW
                </span>
              )}
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {Math.round(latestPrediction.predictedDuration / 60)}m{' '}
              {Math.round(latestPrediction.predictedDuration % 60)}s
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Threshold</p>
              <p className="text-lg font-semibold text-gray-900">
                {Math.round(latestPrediction.threshold / 60)}m
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Confidence</p>
              <p className="text-lg font-semibold text-gray-900">
                {(latestPrediction.confidence * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-500">Predicted At</p>
            <p className="text-sm text-gray-900">
              {new Date(latestPrediction.timestamp).toLocaleString()}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p>No prediction available.</p>
          <p className="text-sm mt-2">
            {baseline
              ? 'Click "Generate Prediction" to create a prediction.'
              : 'Calculate a baseline first to enable predictions.'}
          </p>
        </div>
      )}
    </div>
  )
}


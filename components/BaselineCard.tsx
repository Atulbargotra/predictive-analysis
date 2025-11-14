interface BaselineCardProps {
  baseline: any
  windowType: 'daily' | 'weekly' | 'monthly'
  onWindowTypeChange: (type: 'daily' | 'weekly' | 'monthly') => void
  onRecalculate: () => void
  isLoading: boolean
}

export default function BaselineCard({
  baseline,
  windowType,
  onWindowTypeChange,
  onRecalculate,
  isLoading,
}: BaselineCardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Dynamic Baseline</h3>
        <div className="flex space-x-2">
          <select
            value={windowType}
            onChange={(e) =>
              onWindowTypeChange(
                e.target.value as 'daily' | 'weekly' | 'monthly'
              )
            }
            className="text-sm border border-gray-300 rounded-md px-3 py-1"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <button
            onClick={onRecalculate}
            disabled={isLoading}
            className="px-4 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {isLoading ? 'Calculating...' : 'Recalculate'}
          </button>
        </div>
      </div>

      {baseline ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Baseline Duration</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(baseline.baselineDuration / 60)}m{' '}
                {Math.round(baseline.baselineDuration % 60)}s
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Variance (Std Dev)</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round(baseline.variance / 60)}m
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Confidence</p>
              <p className="text-lg font-semibold text-gray-900">
                {(baseline.confidence * 100).toFixed(1)}%
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Sample Size</p>
              <p className="text-lg font-semibold text-gray-900">
                {baseline.sampleSize} executions
              </p>
            </div>
          </div>
          <div>
            <p className="text-sm text-gray-500">Last Updated</p>
            <p className="text-sm text-gray-900">
              {new Date(baseline.lastUpdated).toLocaleString()}
            </p>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <p>No baseline calculated yet.</p>
          <p className="text-sm mt-2">
            Click "Recalculate" to generate a baseline from historical data.
          </p>
        </div>
      )}
    </div>
  )
}


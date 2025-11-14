export interface BatchJob {
  id: string
  name: string
  description: string | null
  schedule: string
  enabled: boolean
  createdAt: Date
  updatedAt: Date
}

export interface BatchJobExecution {
  id: string
  jobId: string
  startTime: Date
  endTime: Date | null
  duration: number | null
  status: 'success' | 'failed' | 'running'
  metrics: Record<string, any> | null
  createdAt: Date
}

export interface Baseline {
  id: string
  jobId: string
  windowType: 'daily' | 'weekly' | 'monthly'
  baselineDuration: number
  variance: number
  confidence: number
  lastUpdated: Date
  pattern: Record<string, any> | null
  sampleSize: number
}

export interface Prediction {
  id: string
  jobId: string
  predictedDuration: number
  confidence: number
  isSlow: boolean
  threshold: number
  timestamp: Date
  actualDuration: number | null
}

export interface DashboardMetrics {
  totalJobs: number
  activeJobs: number
  slowJobs: number
  recentExecutions: number
  averageDuration: number
  successRate: number
}


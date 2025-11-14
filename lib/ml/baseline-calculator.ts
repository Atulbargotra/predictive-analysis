/**
 * Dynamic Baseline Calculator
 * 
 * Calculates dynamic baselines for batch job runtimes accounting for
 * daily, weekly, and monthly variance patterns.
 */

export interface ExecutionData {
  startTime: Date
  duration: number
  status: string
}

export interface BaselineResult {
  baselineDuration: number
  variance: number
  confidence: number
  pattern: {
    daily?: Record<number, number> // hour -> avg duration
    weekly?: Record<number, number> // day of week -> avg duration
    monthly?: Record<number, number> // day of month -> avg duration
  }
  sampleSize: number
}

export interface PredictionResult {
  predictedDuration: number
  confidence: number
  isSlow: boolean
  threshold: number
}

export class BaselineCalculator {
  /**
   * Calculate dynamic baseline for a job
   */
  static calculateBaseline(
    executions: ExecutionData[],
    windowType: 'daily' | 'weekly' | 'monthly'
  ): BaselineResult {
    if (executions.length === 0) {
      throw new Error('No execution data provided')
    }

    // Filter successful executions only
    const successfulExecutions = executions.filter(
      (e) => e.status === 'success' && e.duration > 0
    )

    if (successfulExecutions.length < 10) {
      // Not enough data, use simple average
      return this.calculateSimpleBaseline(successfulExecutions)
    }

    // Calculate patterns based on window type
    const pattern = this.calculatePatterns(successfulExecutions, windowType)

    // Calculate baseline using weighted average based on patterns
    const baselineDuration = this.calculateWeightedBaseline(
      successfulExecutions,
      pattern,
      windowType
    )

    // Calculate variance (standard deviation)
    const variance = this.calculateVariance(successfulExecutions, baselineDuration)

    // Calculate confidence based on sample size and variance
    const confidence = this.calculateConfidence(successfulExecutions.length, variance)

    return {
      baselineDuration,
      variance,
      confidence,
      pattern,
      sampleSize: successfulExecutions.length,
    }
  }

  /**
   * Simple baseline when not enough data
   */
  private static calculateSimpleBaseline(
    executions: ExecutionData[]
  ): BaselineResult {
    const durations = executions.map((e) => e.duration)
    const baselineDuration = durations.reduce((a, b) => a + b, 0) / durations.length
    const variance = this.calculateVariance(executions, baselineDuration)

    return {
      baselineDuration,
      variance,
      confidence: Math.min(0.7, executions.length / 20),
      pattern: {},
      sampleSize: executions.length,
    }
  }

  /**
   * Calculate seasonal patterns
   */
  private static calculatePatterns(
    executions: ExecutionData[],
    windowType: 'daily' | 'weekly' | 'monthly'
  ): BaselineResult['pattern'] {
    const pattern: BaselineResult['pattern'] = {}

    if (windowType === 'daily' || windowType === 'weekly') {
      // Daily pattern: group by hour of day
      const hourlyData: Record<number, number[]> = {}
      executions.forEach((e) => {
        const hour = new Date(e.startTime).getHours()
        if (!hourlyData[hour]) hourlyData[hour] = []
        hourlyData[hour].push(e.duration)
      })

      pattern.daily = {}
      Object.keys(hourlyData).forEach((hour) => {
        const values = hourlyData[parseInt(hour)]
        pattern.daily![parseInt(hour)] =
          values.reduce((a, b) => a + b, 0) / values.length
      })
    }

    if (windowType === 'weekly' || windowType === 'monthly') {
      // Weekly pattern: group by day of week
      const weeklyData: Record<number, number[]> = {}
      executions.forEach((e) => {
        const dayOfWeek = new Date(e.startTime).getDay()
        if (!weeklyData[dayOfWeek]) weeklyData[dayOfWeek] = []
        weeklyData[dayOfWeek].push(e.duration)
      })

      pattern.weekly = {}
      Object.keys(weeklyData).forEach((day) => {
        const values = weeklyData[parseInt(day)]
        pattern.weekly![parseInt(day)] =
          values.reduce((a, b) => a + b, 0) / values.length
      })
    }

    if (windowType === 'monthly') {
      // Monthly pattern: group by day of month
      const monthlyData: Record<number, number[]> = {}
      executions.forEach((e) => {
        const dayOfMonth = new Date(e.startTime).getDate()
        if (!monthlyData[dayOfMonth]) monthlyData[dayOfMonth] = []
        monthlyData[dayOfMonth].push(e.duration)
      })

      pattern.monthly = {}
      Object.keys(monthlyData).forEach((day) => {
        const values = monthlyData[parseInt(day)]
        pattern.monthly![parseInt(day)] =
          values.reduce((a, b) => a + b, 0) / values.length
      })
    }

    return pattern
  }

  /**
   * Calculate weighted baseline using patterns
   */
  private static calculateWeightedBaseline(
    executions: ExecutionData[],
    pattern: BaselineResult['pattern'],
    windowType: 'daily' | 'weekly' | 'monthly'
  ): number {
    // Get current time context
    const now = new Date()
    const currentHour = now.getHours()
    const currentDayOfWeek = now.getDay()
    const currentDayOfMonth = now.getDate()

    // Calculate weights based on pattern matching
    let weightedSum = 0
    let totalWeight = 0

    executions.forEach((execution) => {
      const execTime = new Date(execution.startTime)
      const execHour = execTime.getHours()
      const execDayOfWeek = execTime.getDay()
      const execDayOfMonth = execTime.getDate()

      let weight = 1.0

      // Increase weight for similar time contexts
      if (pattern.daily && Math.abs(execHour - currentHour) <= 2) {
        weight *= 1.5
      }
      if (pattern.weekly && execDayOfWeek === currentDayOfWeek) {
        weight *= 1.3
      }
      if (pattern.monthly && Math.abs(execDayOfMonth - currentDayOfMonth) <= 3) {
        weight *= 1.2
      }

      weightedSum += execution.duration * weight
      totalWeight += weight
    })

    return weightedSum / totalWeight
  }

  /**
   * Calculate variance (standard deviation)
   */
  private static calculateVariance(
    executions: ExecutionData[],
    mean: number
  ): number {
    const squaredDiffs = executions.map((e) => Math.pow(e.duration - mean, 2))
    const variance = squaredDiffs.reduce((a, b) => a + b, 0) / executions.length
    return Math.sqrt(variance)
  }

  /**
   * Calculate confidence based on sample size and variance
   */
  private static calculateConfidence(sampleSize: number, variance: number): number {
    // More samples = higher confidence
    const sizeConfidence = Math.min(1.0, sampleSize / 100)

    // Lower variance = higher confidence
    const mean = 1.0 // normalized
    const cv = variance / mean // coefficient of variation
    const varianceConfidence = Math.max(0.5, 1.0 - cv)

    // Combined confidence
    return (sizeConfidence * 0.6 + varianceConfidence * 0.4)
  }

  /**
   * Predict duration and detect slowness
   */
  static predict(
    baseline: BaselineResult,
    currentContext?: { hour?: number; dayOfWeek?: number; dayOfMonth?: number }
  ): PredictionResult {
    let predictedDuration = baseline.baselineDuration

    // Adjust prediction based on current context and patterns
    if (currentContext && baseline.pattern) {
      const adjustments: number[] = []

      if (currentContext.hour !== undefined && baseline.pattern.daily) {
        const hourPattern = baseline.pattern.daily[currentContext.hour]
        if (hourPattern) {
          adjustments.push(hourPattern / baseline.baselineDuration)
        }
      }

      if (currentContext.dayOfWeek !== undefined && baseline.pattern.weekly) {
        const dayPattern = baseline.pattern.weekly[currentContext.dayOfWeek]
        if (dayPattern) {
          adjustments.push(dayPattern / baseline.baselineDuration)
        }
      }

      if (currentContext.dayOfMonth !== undefined && baseline.pattern.monthly) {
        const monthPattern = baseline.pattern.monthly[currentContext.dayOfMonth]
        if (monthPattern) {
          adjustments.push(monthPattern / baseline.baselineDuration)
        }
      }

      if (adjustments.length > 0) {
        const avgAdjustment = adjustments.reduce((a, b) => a + b, 0) / adjustments.length
        predictedDuration = baseline.baselineDuration * avgAdjustment
      }
    }

    // Threshold: baseline + 2 standard deviations
    const threshold = baseline.baselineDuration + 2 * baseline.variance

    // Check if predicted duration exceeds threshold
    const isSlow = predictedDuration > threshold

    return {
      predictedDuration,
      confidence: baseline.confidence,
      isSlow,
      threshold,
    }
  }
}


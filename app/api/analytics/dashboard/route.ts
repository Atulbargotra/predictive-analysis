import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/analytics/dashboard - Get dashboard metrics
export async function GET(request: NextRequest) {
  try {
    // Get total jobs
    const totalJobs = await prisma.batchJob.count()
    const activeJobs = await prisma.batchJob.count({
      where: { enabled: true },
    })

    // Get recent executions (last 24 hours)
    const oneDayAgo = new Date()
    oneDayAgo.setHours(oneDayAgo.getHours() - 24)

    const recentExecutions = await prisma.batchJobExecution.findMany({
      where: {
        startTime: {
          gte: oneDayAgo,
        },
      },
    })

    const successfulExecutions = recentExecutions.filter(
      (e) => e.status === 'success'
    )
    const failedExecutions = recentExecutions.filter((e) => e.status === 'failed')

    // Get slow jobs (predictions with isSlow = true) - count distinct jobIds
    const slowPredictions = await prisma.prediction.findMany({
      where: {
        isSlow: true,
        timestamp: {
          gte: oneDayAgo,
        },
      },
      distinct: ['jobId'],
      select: {
        jobId: true,
      },
    })
    const slowJobsCount = slowPredictions.length

    // Calculate average duration
    const durations = successfulExecutions
      .map((e) => e.duration)
      .filter((d): d is number => d !== null)
    const averageDuration =
      durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0

    // Calculate success rate
    const successRate =
      recentExecutions.length > 0
        ? (successfulExecutions.length / recentExecutions.length) * 100
        : 0

    return NextResponse.json({
      totalJobs,
      activeJobs,
      slowJobs: slowJobsCount,
      recentExecutions: recentExecutions.length,
      averageDuration: Math.round(averageDuration),
      successRate: Math.round(successRate * 100) / 100,
      successfulExecutions: successfulExecutions.length,
      failedExecutions: failedExecutions.length,
    })
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard metrics' },
      { status: 500 }
    )
  }
}


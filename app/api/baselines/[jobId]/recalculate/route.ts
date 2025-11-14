import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { BaselineCalculator } from '@/lib/ml/baseline-calculator'

// POST /api/baselines/:jobId/recalculate - Recalculate baseline
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params
    const searchParams = request.nextUrl.searchParams
    const windowType = (searchParams.get('windowType') ||
      'weekly') as 'daily' | 'weekly' | 'monthly'

    // Get historical executions (last 90 days)
    const ninetyDaysAgo = new Date()
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90)

    const executions = await prisma.batchJobExecution.findMany({
      where: {
        jobId,
        status: 'success',
        startTime: {
          gte: ninetyDaysAgo,
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    })
    console.log('executions', executions)
    if (executions.length < 3) {
      return NextResponse.json(
        { error: 'Not enough execution data (minimum 10 required)' },
        { status: 400 }
      )
    }

    // Calculate baseline
    const baselineResult = BaselineCalculator.calculateBaseline(
      executions.map((e) => ({
        startTime: e.startTime,
        duration: e.duration || 0,
        status: e.status,
      })),
      windowType
    )

    // Save or update baseline
    const baseline = await prisma.baseline.upsert({
      where: {
        jobId_windowType: {
          jobId,
          windowType,
        },
      },
      update: {
        baselineDuration: baselineResult.baselineDuration,
        variance: baselineResult.variance,
        confidence: baselineResult.confidence,
        pattern: baselineResult.pattern as any,
        sampleSize: baselineResult.sampleSize,
        lastUpdated: new Date(),
      },
      create: {
        jobId,
        windowType,
        baselineDuration: baselineResult.baselineDuration,
        variance: baselineResult.variance,
        confidence: baselineResult.confidence,
        pattern: baselineResult.pattern as any,
        sampleSize: baselineResult.sampleSize,
      },
    })

    return NextResponse.json(baseline)
  } catch (error) {
    console.error('Error recalculating baseline:', error)
    return NextResponse.json(
      { error: 'Failed to recalculate baseline' },
      { status: 500 }
    )
  }
}


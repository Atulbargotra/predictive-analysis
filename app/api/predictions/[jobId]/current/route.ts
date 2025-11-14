import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { BaselineCalculator } from '@/lib/ml/baseline-calculator'

// POST /api/predictions/:jobId/current - Get current prediction
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params
    const searchParams = request.nextUrl.searchParams
    const windowType = (searchParams.get('windowType') ||
      'weekly') as 'daily' | 'weekly' | 'monthly'

    // Get baseline
    const baseline = await prisma.baseline.findUnique({
      where: {
        jobId_windowType: {
          jobId,
          windowType,
        },
      },
    })

    if (!baseline) {
      return NextResponse.json(
        { error: 'Baseline not found. Please calculate baseline first.' },
        { status: 404 }
      )
    }

    // Get current context
    const now = new Date()
    const currentContext = {
      hour: now.getHours(),
      dayOfWeek: now.getDay(),
      dayOfMonth: now.getDate(),
    }

    // Create baseline result object
    const baselineResult = {
      baselineDuration: baseline.baselineDuration,
      variance: baseline.variance,
      confidence: baseline.confidence,
      pattern: baseline.pattern as any,
      sampleSize: baseline.sampleSize,
    }

    // Generate prediction
    const prediction = BaselineCalculator.predict(baselineResult, currentContext)

    // Save prediction
    const savedPrediction = await prisma.prediction.create({
      data: {
        jobId,
        predictedDuration: prediction.predictedDuration,
        confidence: prediction.confidence,
        isSlow: prediction.isSlow,
        threshold: prediction.threshold,
      },
    })

    return NextResponse.json(savedPrediction)
  } catch (error) {
    console.error('Error generating prediction:', error)
    return NextResponse.json(
      { error: 'Failed to generate prediction' },
      { status: 500 }
    )
  }
}


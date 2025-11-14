import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/baselines/:jobId - Get baseline for job
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  try {
    const { jobId } = await params
    const searchParams = request.nextUrl.searchParams
    const windowType = (searchParams.get('windowType') ||
      'weekly') as 'daily' | 'weekly' | 'monthly'

    const baseline = await prisma.baseline.findUnique({
      where: {
        jobId_windowType: {
          jobId,
          windowType,
        },
      },
    })

    if (!baseline) {
      return NextResponse.json({ error: 'Baseline not found' }, { status: 404 })
    }

    return NextResponse.json(baseline)
  } catch (error) {
    console.error('Error fetching baseline:', error)
    return NextResponse.json(
      { error: 'Failed to fetch baseline' },
      { status: 500 }
    )
  }
}


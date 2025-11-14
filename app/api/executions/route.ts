import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const executionSchema = z.object({
  jobId: z.string().uuid(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional(),
  duration: z.number().optional(),
  status: z.enum(['success', 'failed', 'running']),
  metrics: z.record(z.any()).optional(),
})

// GET /api/executions - List executions
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const jobId = searchParams.get('jobId')
    const limit = parseInt(searchParams.get('limit') || '50')
    const status = searchParams.get('status')

    const where: any = {}
    if (jobId) where.jobId = jobId
    if (status) where.status = status

    const executions = await prisma.batchJobExecution.findMany({
      where,
      take: limit,
      orderBy: { startTime: 'desc' },
      include: {
        job: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    return NextResponse.json(executions)
  } catch (error) {
    console.error('Error fetching executions:', error)
    return NextResponse.json(
      { error: 'Failed to fetch executions' },
      { status: 500 }
    )
  }
}

// POST /api/executions - Record execution
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = executionSchema.parse(body)

    const execution = await prisma.batchJobExecution.create({
      data: {
        ...data,
        startTime: new Date(data.startTime),
        endTime: data.endTime ? new Date(data.endTime) : null,
      },
    })

    // Trigger baseline recalculation if needed (async)
    if (data.status === 'success' && data.duration) {
      // This could be done in a background job
      recalculateBaselineIfNeeded(data.jobId).catch(console.error)
    }

    return NextResponse.json(execution, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating execution:', error)
    return NextResponse.json(
      { error: 'Failed to create execution' },
      { status: 500 }
    )
  }
}

async function recalculateBaselineIfNeeded(jobId: string) {
  // Check if we have enough new data to recalculate
  const executionCount = await prisma.batchJobExecution.count({
    where: {
      jobId,
      status: 'success',
    },
  })

  // Recalculate if we have a new batch of 10 executions
  if (executionCount % 10 === 0) {
    // Trigger recalculation (this would call the baseline calculation service)
    // For now, we'll just log it
    console.log(`Triggering baseline recalculation for job ${jobId}`)
  }
}


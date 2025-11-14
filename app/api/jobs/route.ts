import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const jobSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  schedule: z.string(),
  enabled: z.boolean().optional().default(true),
})

// GET /api/jobs - List all jobs
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const enabled = searchParams.get('enabled')

    const where = enabled !== null ? { enabled: enabled === 'true' } : {}

    const jobs = await prisma.batchJob.findMany({
      where,
      include: {
        _count: {
          select: {
            executions: true,
            predictions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(jobs)
  } catch (error) {
    console.error('Error fetching jobs:', error)
    return NextResponse.json(
      { error: 'Failed to fetch jobs' },
      { status: 500 }
    )
  }
}

// POST /api/jobs - Create a new job
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = jobSchema.parse(body)

    const job = await prisma.batchJob.create({
      data,
    })

    return NextResponse.json(job, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid input', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating job:', error)
    return NextResponse.json(
      { error: 'Failed to create job' },
      { status: 500 }
    )
  }
}


/**
 * Seed script to populate database with sample data
 * Run with: npx tsx scripts/seed.ts
 */

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clear existing data (for idempotent seeding)
  console.log('Clearing existing data...')
  await prisma.prediction.deleteMany()
  await prisma.baseline.deleteMany()
  await prisma.batchJobExecution.deleteMany()
  await prisma.batchJob.deleteMany()
  console.log('Existing data cleared.')

  // Create sample jobs
  const job1 = await prisma.batchJob.create({
    data: {
      name: 'Daily Report Generation',
      description: 'Generates daily sales and revenue reports',
      schedule: '0 2 * * *', // 2 AM daily
      enabled: true,
    },
  })

  const job2 = await prisma.batchJob.create({
    data: {
      name: 'Weekly Analytics Processing',
      description: 'Processes weekly analytics data',
      schedule: '0 3 * * 1', // 3 AM every Monday
      enabled: true,
    },
  })

  const job3 = await prisma.batchJob.create({
    data: {
      name: 'Monthly Reconciliation',
      description: 'Monthly financial reconciliation',
      schedule: '0 4 1 * *', // 4 AM on 1st of every month
      enabled: true,
    },
  })

  console.log('Created jobs:', { job1: job1.id, job2: job2.id, job3: job3.id })

  // Generate sample executions for job1 (last 30 days)
  const now = new Date()
  const executions1 = []

  for (let i = 0; i < 30; i++) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    date.setHours(2, 0, 0, 0) // 2 AM

    // Add some variance: base duration 900s (15 min) with daily/weekly patterns
    const dayOfWeek = date.getDay()
    const hour = date.getHours()
    
    // Weekly pattern: Monday/Wednesday/Friday are slower
    let baseDuration = 900
    if ([1, 3, 5].includes(dayOfWeek)) {
      baseDuration = 1200 // 20 min
    }

    // Add random variance
    const variance = (Math.random() - 0.5) * 300 // ±5 minutes
    const duration = Math.max(300, baseDuration + variance)

    const execution = await prisma.batchJobExecution.create({
      data: {
        jobId: job1.id,
        startTime: date,
        endTime: new Date(date.getTime() + duration * 1000),
        duration,
        status: Math.random() > 0.1 ? 'success' : 'failed',
        metrics: {
          cpu: 40 + Math.random() * 20,
          memory: 800 + Math.random() * 400,
        },
      },
    })
    executions1.push(execution)
  }

  // Generate sample executions for job2 (last 8 weeks)
  const executions2 = []
  for (let i = 0; i < 8; i++) {
    const date = new Date(now)
    // Go back i weeks and find the Monday of that week
    date.setDate(date.getDate() - i * 7)
    // Get day of week (0 = Sunday, 1 = Monday, ..., 6 = Saturday)
    const dayOfWeek = date.getDay()
    // Calculate days to subtract to get to Monday
    // If Sunday (0), go back 6 days; otherwise go back (dayOfWeek - 1) days
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    date.setDate(date.getDate() - daysToMonday)
    date.setHours(3, 0, 0, 0) // 3 AM

    const baseDuration = 1800 // 30 min
    const variance = (Math.random() - 0.5) * 600 // ±10 minutes
    const duration = Math.max(600, baseDuration + variance)

    await prisma.batchJobExecution.create({
      data: {
        jobId: job2.id,
        startTime: date,
        endTime: new Date(date.getTime() + duration * 1000),
        duration,
        status: 'success',
        metrics: {
          cpu: 50 + Math.random() * 30,
          memory: 1200 + Math.random() * 600,
        },
      },
    })
  }

  // Generate sample executions for job3 (last 6 months)
  const executions3 = []
  for (let i = 0; i < 6; i++) {
    const date = new Date(now)
    date.setMonth(date.getMonth() - i)
    date.setDate(1) // 1st of month
    date.setHours(4, 0, 0, 0) // 4 AM

    const baseDuration = 3600 // 1 hour
    const variance = (Math.random() - 0.5) * 1200 // ±20 minutes
    const duration = Math.max(1800, baseDuration + variance)

    await prisma.batchJobExecution.create({
      data: {
        jobId: job3.id,
        startTime: date,
        endTime: new Date(date.getTime() + duration * 1000),
        duration,
        status: 'success',
        metrics: {
          cpu: 60 + Math.random() * 20,
          memory: 2000 + Math.random() * 1000,
        },
      },
    })
  }

  console.log(`Created ${executions1.length} executions for job1`)
  console.log(`Created ${executions2.length} executions for job2`)
  console.log(`Created ${executions3.length} executions for job3`)

  console.log('Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })


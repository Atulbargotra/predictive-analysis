# Batch Job Slowness Prediction System

A production-grade system for predicting batch job slowness by establishing dynamic baselines that account for daily, weekly, and monthly variance patterns.

## Features

- **Dynamic Baseline Calculation**: Automatically calculates baselines for batch jobs accounting for:
  - Daily patterns (hourly variations)
  - Weekly patterns (day-of-week variations)
  - Monthly patterns (day-of-month variations)

- **Slowness Prediction**: Predicts if a job will run slowly based on:
  - Historical execution data
  - Current time context
  - Statistical variance analysis

- **Real-time Monitoring**: Dashboard with:
  - Job status overview
  - Execution history visualization
  - Baseline and prediction metrics
  - Alert notifications for slow jobs

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL with TimescaleDB extension
- **ML/Analytics**: Custom TypeScript implementation with statistical models
- **State Management**: Zustand, React Query

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+ with TimescaleDB extension
- (Optional) Redis for caching

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd wealth-hackathon
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure:
   - `DATABASE_URL`: PostgreSQL connection string
   - `REDIS_URL`: (Optional) Redis connection string

4. **Set up TimescaleDB**
   ```sql
   -- Connect to your PostgreSQL database
   CREATE EXTENSION IF NOT EXISTS timescaledb;
   ```

5. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

6. **Generate Prisma client**
   ```bash
   npm run db:generate
   ```

7. **Seed sample data (optional)**
   ```bash
   npm run db:seed
   ```

8. **Start the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Docker Setup

Alternatively, use Docker Compose for easy setup:

```bash
docker-compose up -d
```

This will start:
- PostgreSQL with TimescaleDB
- Redis
- Next.js application

## Usage

### 1. Create a Batch Job

Use the API or UI to create a batch job:

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Daily Report Generation",
    "description": "Generates daily sales reports",
    "schedule": "0 2 * * *",
    "enabled": true
  }'
```

### 2. Record Executions

Record job executions as they complete:

```bash
curl -X POST http://localhost:3000/api/executions \
  -H "Content-Type: application/json" \
  -d '{
    "jobId": "<job-id>",
    "startTime": "2024-01-15T02:00:00Z",
    "endTime": "2024-01-15T02:15:30Z",
    "duration": 930,
    "status": "success",
    "metrics": {
      "cpu": 45.2,
      "memory": 1024
    }
  }'
```

### 3. Calculate Baseline

Calculate dynamic baseline for a job:

```bash
curl -X POST http://localhost:3000/api/baselines/<job-id>/recalculate?windowType=weekly
```

### 4. Generate Prediction

Generate a prediction for upcoming execution:

```bash
curl -X POST http://localhost:3000/api/predictions/<job-id>/current?windowType=weekly
```

## API Endpoints

### Jobs
- `GET /api/jobs` - List all jobs
- `POST /api/jobs` - Create a job
- `GET /api/jobs/:id` - Get job details
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Executions
- `GET /api/executions` - List executions
- `POST /api/executions` - Record execution

### Baselines
- `GET /api/baselines/:jobId` - Get baseline
- `POST /api/baselines/:jobId/recalculate` - Recalculate baseline

### Predictions
- `GET /api/predictions/:jobId` - Get predictions
- `POST /api/predictions/:jobId/current` - Generate prediction

### Analytics
- `GET /api/analytics/dashboard` - Dashboard metrics

## Algorithm Details

### Dynamic Baseline Calculation

The system uses a weighted average approach that:

1. **Collects Historical Data**: Analyzes last 90 days of successful executions
2. **Detects Patterns**: Identifies daily, weekly, and monthly patterns
3. **Calculates Weighted Baseline**: Uses time-context matching to weight similar executions higher
4. **Computes Variance**: Calculates standard deviation for threshold determination

### Slowness Detection

A job is flagged as "slow" if:
```
predicted_duration > baseline_duration + (2 × standard_deviation)
```

### Confidence Calculation

Confidence is based on:
- Sample size (more data = higher confidence)
- Variance (lower variance = higher confidence)

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   ├── jobs/              # Job detail pages
│   └── page.tsx           # Dashboard
├── components/             # React components
├── lib/                   # Utilities
│   ├── ml/                # ML algorithms
│   ├── prisma.ts          # Database client
│   └── types.ts           # TypeScript types
├── prisma/                # Database schema
└── public/                 # Static assets
```

## Development

```bash
# Run development server
npm run dev

# Run database migrations
npm run db:migrate

# Open Prisma Studio
npm run db:studio

# Build for production
npm run build
npm start
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure production database
3. Run migrations: `npm run db:migrate`
4. Build: `npm run build`
5. Start: `npm start`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT


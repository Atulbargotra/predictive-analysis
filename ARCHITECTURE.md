# Batch Job Slowness Prediction System - Architecture

## System Overview

A production-grade system for predicting batch job slowness by establishing dynamic baselines that account for daily, weekly, and monthly variance patterns.

## Architecture Design

### High-Level Architecture

```
┌─────────────────┐
│   Next.js UI    │  (Frontend Dashboard)
│   (React/TS)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│   Next.js API   │  (Backend API Routes)
│   (REST/GraphQL)│
└────────┬────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐ ┌──────────────┐
│PostgreSQL│ │  ML Service  │
│TimescaleDB│ │  (Python)   │
└────────┘ └──────────────┘
    │            │
    └─────┬──────┘
          ▼
    ┌─────────┐
    │  Redis  │  (Caching)
    └─────────┘
```

## Tech Stack

### Frontend
- **Next.js 14** (App Router) - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Recharts** - Data visualization
- **Zustand** - State management
- **React Query** - Data fetching & caching

### Backend
- **Next.js API Routes** - Serverless API
- **Prisma ORM** - Database access
- **PostgreSQL + TimescaleDB** - Time-series database
- **Redis** - Caching layer
- **WebSockets** - Real-time updates

### ML/Analytics
- **Python FastAPI** - ML service (optional microservice)
- **Pandas** - Data processing
- **Scikit-learn** - Statistical models
- **Prophet** - Time series forecasting
- **NumPy** - Numerical computations

## Data Model

### Core Entities

```typescript
// Batch Job Definition
BatchJob {
  id: string (UUID)
  name: string
  description: string
  schedule: string (cron)
  enabled: boolean
  createdAt: timestamp
  updatedAt: timestamp
}

// Job Execution Record
BatchJobExecution {
  id: string (UUID)
  jobId: string (FK)
  startTime: timestamp
  endTime: timestamp
  duration: number (seconds)
  status: 'success' | 'failed' | 'running'
  metrics: JSON (CPU, memory, etc.)
  createdAt: timestamp
}

// Dynamic Baseline
Baseline {
  id: string (UUID)
  jobId: string (FK)
  windowType: 'daily' | 'weekly' | 'monthly'
  baselineDuration: number (seconds)
  variance: number (standard deviation)
  confidence: number (0-1)
  lastUpdated: timestamp
  pattern: JSON (seasonal patterns)
}

// Prediction
Prediction {
  id: string (UUID)
  jobId: string (FK)
  predictedDuration: number (seconds)
  confidence: number (0-1)
  isSlow: boolean
  threshold: number (seconds)
  timestamp: timestamp
}
```

## ML Algorithm Design

### Dynamic Baseline Calculation

1. **Data Collection**: Collect historical execution data (min 30 days)
2. **Pattern Detection**: Identify daily/weekly/monthly patterns
3. **Baseline Calculation**: 
   - Use moving average with seasonal decomposition
   - Calculate mean and standard deviation per time window
   - Account for outliers using IQR method
4. **Prediction**: 
   - Use Prophet for time series forecasting
   - Calculate confidence intervals
   - Flag as "slow" if predicted > baseline + 2*std

### Algorithm Flow

```
Historical Data → Seasonal Decomposition → Baseline Calculation
                                              ↓
Current Execution → Feature Extraction → Prediction Model
                                              ↓
                                    Slowness Detection
```

## API Design

### REST Endpoints

```
POST   /api/jobs                    - Create batch job
GET    /api/jobs                    - List all jobs
GET    /api/jobs/:id                - Get job details
PUT    /api/jobs/:id                - Update job
DELETE /api/jobs/:id                - Delete job

POST   /api/executions              - Record execution
GET    /api/executions              - List executions
GET    /api/executions/:id          - Get execution details

GET    /api/baselines/:jobId        - Get baseline for job
POST   /api/baselines/:jobId/recalculate - Recalculate baseline

GET    /api/predictions/:jobId      - Get predictions
GET    /api/predictions/:jobId/current - Get current prediction

GET    /api/analytics/dashboard     - Dashboard metrics
GET    /api/analytics/trends/:jobId - Trend analysis
```

## UI Components

### Dashboard Pages
1. **Overview Dashboard** - All jobs status, alerts
2. **Job Detail Page** - Individual job metrics, predictions
3. **Analytics Page** - Trends, patterns, comparisons
4. **Settings Page** - Job configuration, thresholds

### Key Features
- Real-time job status updates
- Interactive charts (duration trends, predictions)
- Alert notifications (slow jobs, anomalies)
- Baseline visualization
- Historical comparison

## Deployment

### Environment Variables
```
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
ML_SERVICE_URL=http://ml-service:8000 (optional)
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Docker Compose
- PostgreSQL with TimescaleDB
- Redis
- Next.js app
- ML Service (optional)

## Security
- Authentication (NextAuth.js)
- API rate limiting
- Input validation
- SQL injection prevention (Prisma)
- CORS configuration

## Performance
- Database indexing on time-series columns
- Redis caching for frequent queries
- Pagination for large datasets
- Lazy loading for charts
- WebSocket for real-time updates


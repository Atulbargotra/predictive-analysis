# Quick Start Guide

Get the Batch Job Prediction System up and running in 5 minutes!

## Prerequisites Check

- ✅ Node.js 18+ installed
- ✅ PostgreSQL 14+ installed
- ✅ Docker (optional, for easier setup)

## Option 1: Docker Setup (Recommended)

1. **Start services**
   ```bash
   docker-compose up -d
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Create a `.env` file in the root directory with the following content:
   ```bash
   # Create .env file
   touch .env
   ```
   
   Then add this content to `.env`:
   ```env
   # Database
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/batch_jobs?schema=public"
   
   # Redis (optional, for caching)
   REDIS_URL="redis://localhost:6379"
   
   # ML Service (optional, if using separate service)
   ML_SERVICE_URL="http://localhost:8000"
   
   # Next.js
   NEXT_PUBLIC_API_URL="http://localhost:3000"
   
   # App
   NODE_ENV="development"
   ```
   
   **Note**: If using Docker, the DATABASE_URL above is correct. For manual PostgreSQL setup, update the connection string with your actual credentials.

4. **Set up database**
   ```bash
   # Enable TimescaleDB extension
   docker exec -it batch-jobs-db psql -U postgres -d batch_jobs -c "CREATE EXTENSION IF NOT EXISTS timescaledb;"
   
   # Run migrations
   npm run db:migrate
   ```

5. **Seed sample data**
   ```bash
   npm run db:seed
   ```

6. **Start the app**
   ```bash
   npm run dev
   ```

7. **Open browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Option 2: Manual Setup

1. **Install PostgreSQL with TimescaleDB**
   - Install PostgreSQL 14+
   - Install TimescaleDB extension
   - Create database: `CREATE DATABASE batch_jobs;`
   - Enable extension: `CREATE EXTENSION timescaledb;`

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Create a `.env` file in the root directory:
   ```bash
   touch .env
   ```
   
   Add this content to `.env` (update DATABASE_URL with your actual credentials):
   ```env
   # Database
   DATABASE_URL="postgresql://your_user:your_password@localhost:5432/batch_jobs?schema=public"
   
   # Redis (optional, for caching)
   REDIS_URL="redis://localhost:6379"
   
   # ML Service (optional, if using separate service)
   ML_SERVICE_URL="http://localhost:8000"
   
   # Next.js
   NEXT_PUBLIC_API_URL="http://localhost:3000"
   
   # App
   NODE_ENV="development"
   ```

4. **Run migrations**
   ```bash
   npm run db:migrate
   ```

5. **Seed sample data (optional)**
   ```bash
   npm run db:seed
   ```

6. **Start the app**
   ```bash
   npm run dev
   ```

## First Steps

1. **View Dashboard**
   - Open http://localhost:3000
   - See overview metrics and job list

2. **Explore a Job**
   - Click on any job from the list
   - View execution history and metrics

3. **Calculate Baseline**
   - Go to a job detail page
   - Click "Recalculate" in the Baseline card
   - Wait for calculation to complete

4. **Generate Prediction**
   - After baseline is calculated
   - Click "Generate Prediction"
   - See if the job is predicted to be slow

## Testing the System

### Create a Test Job

```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Job",
    "description": "A test batch job",
    "schedule": "0 * * * *",
    "enabled": true
  }'
```

### Record Executions

```bash
# Get the job ID from the response above
JOB_ID="<your-job-id>"

# Record a few executions
for i in {1..5}; do
  curl -X POST http://localhost:3000/api/executions \
    -H "Content-Type: application/json" \
    -d "{
      \"jobId\": \"$JOB_ID\",
      \"startTime\": \"2024-01-$(printf %02d $i)T02:00:00Z\",
      \"endTime\": \"2024-01-$(printf %02d $i)T02:15:00Z\",
      \"duration\": 900,
      \"status\": \"success\"
    }"
done
```

### Calculate Baseline

```bash
curl -X POST "http://localhost:3000/api/baselines/$JOB_ID/recalculate?windowType=weekly"
```

### Generate Prediction

```bash
curl -X POST "http://localhost:3000/api/predictions/$JOB_ID/current?windowType=weekly"
```

## Troubleshooting

### Database Connection Issues

- Check PostgreSQL is running: `pg_isready`
- Verify connection string in `.env`
- Ensure TimescaleDB extension is installed

### Migration Errors

- Make sure database exists
- Check user has CREATE privileges
- Try: `npm run db:generate` then `npm run db:migrate`

### Port Already in Use

- Change port: `npm run dev -- -p 3001`
- Or kill process using port 3000

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for system design
- Explore the API endpoints in the codebase
- Customize the ML algorithms in `lib/ml/baseline-calculator.ts`

## Support

For issues or questions:
- Check the README
- Review the architecture documentation
- Examine the code comments

Happy predicting! 🚀


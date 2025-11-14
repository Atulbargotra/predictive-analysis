interface MetricCardProps {
  title: string
  value: string | number
  subtitle: string
  color?: 'blue' | 'red' | 'green' | 'purple'
}

const colorClasses = {
  blue: 'bg-blue-50 text-blue-600 border-blue-200',
  red: 'bg-red-50 text-red-600 border-red-200',
  green: 'bg-green-50 text-green-600 border-green-200',
  purple: 'bg-purple-50 text-purple-600 border-purple-200',
}

export default function MetricCard({
  title,
  value,
  subtitle,
  color = 'blue',
}: MetricCardProps) {
  return (
    <div className={`rounded-lg border p-6 ${colorClasses[color]}`}>
      <div className="text-sm font-medium mb-1">{title}</div>
      <div className="text-3xl font-bold mb-2">{value}</div>
      <div className="text-xs opacity-75">{subtitle}</div>
    </div>
  )
}


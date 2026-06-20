import { useEffect, useState } from 'react'
import StatCard from '../components/StatCard'

export default function Dashboard() {
  const [summary, setSummary] = useState(null)

  useEffect(() => {
    fetch('http://127.0.0.1:8000/dashboard-summary')
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(err => console.error('Failed to load dashboard summary:', err))
  }, [])

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Calorie Target"
          value={summary?.calories_target ? `${summary.calories_target} kcal` : '0 kcal'}
          sub={summary?.calories_target ? 'From your diet plan' : 'No data yet'}
          color="violet"
        />
        <StatCard
          label="BMI"
          value={summary?.bmi ?? '—'}
          sub={summary?.bmi ? 'From your diet plan' : 'No data yet'}
          color="green"
        />
        <StatCard
          label="Day Streak"
          value={summary?.streak ?? 0}
          sub={summary?.streak ? 'Keep it going!' : 'No data yet'}
          color="blue"
        />
        <StatCard
          label="Total Workouts Logged"
          value={summary?.total_workouts ?? 0}
          sub={summary?.total_workouts ? 'All time' : 'No data yet'}
          color="amber"
        />
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Today's Workout</h3>
          <div className="text-center py-10 text-gray-500 text-sm">
            {summary?.streak
              ? `You're on a ${summary.streak}-day streak! Go to AI Trainer to keep tracking.`
              : 'No workout logged yet. Go to Habit Tracker or AI Trainer to start.'}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Today's Nutrition</h3>
          <div className="text-center py-10 text-gray-500 text-sm">
            {summary?.protein_target
              ? `Your target: ${summary.calories_target} kcal, ${summary.protein_target}g protein. Go to Dietician for full details.`
              : 'No nutrition data yet. Go to Dietician to generate a plan.'}
          </div>
        </div>
      </div>
    </div>
  )
}
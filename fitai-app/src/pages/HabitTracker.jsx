import { useEffect, useState } from 'react'

export default function HabitTracker() {
  const [workoutHistory, setWorkoutHistory] = useState([])
  const [skipRisk, setSkipRisk] = useState(0)
  const [message, setMessage] = useState('Log a workout to see your habit insights')
  const [streak, setStreak] = useState(0)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/workout-log')
      const data = await res.json()
      setWorkoutHistory(data.history || [])
    } catch (err) {
      console.error('Failed to load workout history:', err)
    }
  }

  const logToday = async (workedOut) => {
    setLoading(true)
    try {
      const res = await fetch('http://127.0.0.1:8000/workout-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ worked_out: workedOut })
      })
      const data = await res.json()
      setWorkoutHistory(data.history || [])
    } catch (err) {
      console.error('Failed to log workout:', err)
    }
    setLoading(false)
  }

  const simulateWeek = async () => {
    setLoading(true)
    try {
      const res = await fetch('http://127.0.0.1:8000/workout-log/simulate', {
        method: 'POST'
      })
      const data = await res.json()
      setWorkoutHistory(data.history || [])
    } catch (err) {
      console.error('Failed to simulate week:', err)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!workoutHistory.length) {
      setStreak(0)
      setSkipRisk(0)
      setMessage('Log a workout to see your habit insights')
      return
    }

    let tempStreak = 0
    for (let i = workoutHistory.length - 1; i >= 0; i--) {
      if (workoutHistory[i].workedOut) tempStreak++
      else break
    }
    setStreak(tempStreak)

    const totalDays = workoutHistory.length
    const skipped = workoutHistory.filter(d => !d.workedOut).length

    const inactivityRate = skipped / totalDays
    const consistencyScore = tempStreak / totalDays

    const risk = (inactivityRate * 60) + ((1 - consistencyScore) * 40)
    const finalRisk = Math.min(100, Math.round(risk))
    setSkipRisk(finalRisk)

    if (finalRisk > 70) {
      setMessage('⚠ High risk of skipping workouts — Try a short 10-min session today')
    } else if (finalRisk > 40) {
      setMessage('📊 Moderate consistency — Maintain your streak!')
    } else {
      setMessage('🔥 Strong habit detected — Keep your routine going!')
    }
  }, [workoutHistory])

  return (
    <div className="space-y-6">

      {/* MANUAL LOG BUTTONS */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-white mb-3">Log Today's Workout</h3>
        <div className="flex gap-3 mb-3">
          <button
            onClick={() => logToday(true)}
            disabled={loading}
            className="flex-1 bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white text-sm py-2 rounded-lg transition"
          >
            ✅ Worked out today
          </button>
          <button
            onClick={() => logToday(false)}
            disabled={loading}
            className="flex-1 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white text-sm py-2 rounded-lg transition"
          >
            ❌ Skipped today
          </button>
        </div>
        <button
          onClick={simulateWeek}
          disabled={loading}
          className="w-full bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-gray-300 text-xs py-2 rounded-lg transition"
        >
          🎬 Simulate a demo week (for testing)
        </button>
      </div>

      {/* STREAK */}
      <div className="bg-gray-900 p-4 rounded-xl text-center">
        <p className="text-4xl font-bold text-violet-400">{streak}</p>
        <p className="text-xs text-gray-400">Day Streak</p>
      </div>

      {/* SKIP RISK */}
      <div className="bg-gray-900 p-4 rounded-xl">
        <p className="text-sm text-gray-400 mb-2">Skip Risk</p>
        <div className="h-2 bg-gray-800 rounded-full">
          <div
            className="h-2 bg-red-500 rounded-full transition-all"
            style={{ width: `${skipRisk}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {skipRisk}% probability of skipping workout
        </p>
      </div>

      {/* AI MESSAGE */}
      <div className="bg-gray-900 p-4 rounded-xl">
        <p className="text-sm text-green-300">{message}</p>
      </div>

    </div>
  )
}
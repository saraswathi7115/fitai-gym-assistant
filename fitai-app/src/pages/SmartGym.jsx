import { useState } from "react"

export default function SmartGym() {
  const [form, setForm] = useState({
    exercise: "Squats",
    reps: "",
    duration: "",
    avg_knee_angle: ""
  })

  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async () => {
    if (!form.reps || !form.duration || !form.avg_knee_angle) {
      alert("Please fill all fields")
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const res = await fetch("http://127.0.0.1:8000/smart-gym", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          exercise: form.exercise,
          reps: Number(form.reps),
          duration: Number(form.duration),
          avg_knee_angle: Number(form.avg_knee_angle)
        })
      })

      const data = await res.json()
      setResult(data)

    } catch (error) {
      console.log(error)
      alert("Backend not reachable")
    }

    setLoading(false)
  }

  return (
    <div className="space-y-6">

      {/* INPUT CARD */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h2 className="text-white text-lg font-semibold mb-4">
          Smart Gym AI Trainer
        </h2>

        <div className="grid grid-cols-2 gap-3">

          <select
            name="exercise"
            value={form.exercise}
            onChange={handleChange}
            className="bg-gray-800 text-white p-2 rounded"
          >
            <option>Squats</option>
            <option>Push Ups</option>
            <option>Deadlift</option>
            <option>Plank</option>
          </select>

          <input
            name="reps"
            value={form.reps}
            onChange={handleChange}
            placeholder="Reps"
            className="bg-gray-800 text-white p-2 rounded"
          />

          <input
            name="duration"
            value={form.duration}
            onChange={handleChange}
            placeholder="Duration (sec)"
            className="bg-gray-800 text-white p-2 rounded"
          />

          <input
            name="avg_knee_angle"
            value={form.avg_knee_angle}
            onChange={handleChange}
            placeholder="Avg Knee Angle"
            className="bg-gray-800 text-white p-2 rounded"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="mt-4 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded w-full"
        >
          {loading ? "Analyzing Workout..." : "Analyze Workout"}
        </button>
      </div>

      {/* RESULT CARD */}
      {result && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-white space-y-3">

          <h3 className="text-green-400 text-lg font-semibold">
            AI Workout Analysis
          </h3>

          <div>
            <p className="text-gray-400">Fatigue Level</p>
            <p>{result.fatigue_level}</p>
          </div>

          <div>
            <p className="text-gray-400">Rest Time</p>
            <p>{result.rest_time}</p>
          </div>

          <div>
            <p className="text-gray-400">Recommendation</p>
            <p>{result.recommendation}</p>
          </div>

          <div>
            <p className="text-gray-400">Machine Mode</p>
            <p>{result.machine_mode}</p>
          </div>

        </div>
      )}

    </div>
  )
}
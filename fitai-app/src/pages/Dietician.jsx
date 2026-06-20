import { useState } from "react"
import { createDietPlan } from "../api"

export default function Dietician() {
  const [form, setForm] = useState({
    weight: "",
    height: "",
    goal: "muscle gain",
    preference: "veg"
  })

  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleSubmit = async () => {
    setLoading(true)

    try {
      const res = await createDietPlan({
        weight: Number(form.weight),
        height: Number(form.height),
        goal: form.goal,
        preference: form.preference
      })

      setResult(res)
    } catch (err) {
      console.error(err)
    }

    setLoading(false)
  }

  return (
    <div className="space-y-6">

      {/* FORM CARD */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">

        <h2 className="text-white text-lg font-semibold">
          AI Dietician & Calorie Coach
        </h2>

        <div className="grid grid-cols-2 gap-4">

          <input
            className="bg-gray-800 text-white p-2 rounded-lg border border-gray-700"
            placeholder="Weight (kg)"
            onChange={(e) => setForm({ ...form, weight: e.target.value })}
          />

          <input
            className="bg-gray-800 text-white p-2 rounded-lg border border-gray-700"
            placeholder="Height (cm)"
            onChange={(e) => setForm({ ...form, height: e.target.value })}
          />

        </div>

        <div className="grid grid-cols-2 gap-4">

          <select
            className="bg-gray-800 text-white p-2 rounded-lg border border-gray-700"
            onChange={(e) => setForm({ ...form, goal: e.target.value })}
          >
            <option value="muscle gain">Muscle Gain</option>
            <option value="weight loss">Weight Loss</option>
            <option value="maintenance">Maintenance</option>
          </select>

          <select
            className="bg-gray-800 text-white p-2 rounded-lg border border-gray-700"
            onChange={(e) => setForm({ ...form, preference: e.target.value })}
          >
            <option value="veg">Vegetarian</option>
            <option value="non-veg">Non-Vegetarian</option>
          </select>

        </div>

        <button
  onClick={handleSubmit}
  disabled={loading}
  className="bg-violet-600 hover:bg-violet-700 disabled:opacity-70 text-white px-4 py-2 rounded-lg w-full transition flex items-center justify-center gap-2"
>
  {loading && (
    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
  )}
  {loading ? "Generating your AI plan (~10-15s)..." : "Generate AI Diet Plan"}
</button>

      </div>

      {/* RESULT CARD */}
      {result && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-3">

          <h3 className="text-white text-lg font-semibold">
            Your AI Diet Plan
          </h3>

          <div className="grid grid-cols-2 gap-4 text-sm">

            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="text-gray-400">BMI</p>
              <p className="text-white font-bold">{result.bmi}</p>
            </div>

            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="text-gray-400">Calories</p>
              <p className="text-white font-bold">{result.calories}</p>
            </div>

            <div className="bg-gray-800 p-3 rounded-lg">
              <p className="text-gray-400">Protein</p>
              <p className="text-white font-bold">{result.protein} g</p>
            </div>

          </div>

          <div className="bg-gray-800 p-3 rounded-lg">
            <p className="text-gray-400 text-xs mb-1">Diet Plan</p>
            <p className="text-white">{result.diet_plan}</p>
          </div>

          <div className="bg-gray-800 p-3 rounded-lg">
            <p className="text-gray-400 text-xs mb-2">Grocery List</p>
            <div className="flex flex-wrap gap-2">
              {result.grocery_list.map((item, i) => (
                <span key={i} className="text-xs bg-gray-700 text-gray-200 px-2 py-1 rounded-full">
                  {item}
                </span>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  )
}
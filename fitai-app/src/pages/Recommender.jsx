import { useState } from 'react'

export default function Recommender() {
  const [location, setLocation] = useState('')
  const [goal, setGoal] = useState('Muscle gain')
  const [gyms, setGyms] = useState([])
  const [locationFound, setLocationFound] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const searchGyms = async () => {
    if (!location.trim()) {
      setError('Please enter a location')
      return
    }
    setLoading(true)
    setError('')
    setGyms([])

    try {
      const res = await fetch('http://127.0.0.1:8000/gym-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location })
      })
      const data = await res.json()

      if (data.error) {
        setError(data.error)
      } else {
        setGyms(data.gyms || [])
        setLocationFound(data.location_found || '')
      }
    } catch (err) {
      setError(`Backend not reachable: ${err.message}`)
    }

    setLoading(false)
  }

  return (
    <div className="space-y-6">

      {/* INPUT */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">
          AI Gym Recommender (Real Location-Based)
        </h3>

        <div className="flex gap-3 mb-3">
          <input
            value={location}
            onChange={e => setLocation(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && searchGyms()}
            placeholder="Enter a location (e.g. Doddaballapura, Karnataka)"
            className="flex-1 bg-gray-800 border border-gray-700 px-3 py-2 rounded text-white text-sm"
          />
          <select
            value={goal}
            onChange={e => setGoal(e.target.value)}
            className="bg-gray-800 border border-gray-700 px-3 py-2 rounded text-white text-sm"
          >
            <option>Muscle gain</option>
            <option>Weight loss</option>
            <option>Yoga</option>
            <option>CrossFit</option>
          </select>
        </div>

        <button
          onClick={searchGyms}
          disabled={loading}
          className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 w-full px-5 py-2 rounded text-white text-sm transition"
        >
          {loading ? 'Searching real gyms...' : 'Find Nearby Gyms'}
        </button>
      </div>

      {/* RESULTS */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-4">
          Recommended Gyms
        </h3>

        {locationFound && (
          <p className="text-xs text-gray-500 mb-3">📍 Searching near: {locationFound}</p>
        )}

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        {!error && gyms.length === 0 && !loading && (
          <p className="text-gray-500 text-sm">
            Enter a location and search to find real nearby gyms
          </p>
        )}

        {gyms.length > 0 && (
          <div className="space-y-3">
            {gyms.map((g, i) => (
              <div key={i} className="bg-gray-800 rounded-lg p-3">
                <p className="text-white font-medium text-sm">{g.name}</p>
                <p className="text-gray-400 text-xs mt-1">{g.address}</p>
                {g.phone !== 'Not listed' && (
                  <p className="text-gray-500 text-xs mt-1">📞 {g.phone}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}
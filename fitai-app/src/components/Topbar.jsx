import { useLocation } from 'react-router-dom'

const titles = {
  '/dashboard':   ['Dashboard',     "Let's get started"],
  '/trainer':     ['AI Trainer',    'Real-time pose & form feedback'],
  '/diet':        ['Dietician',     'Personalized nutrition planning'],
  '/smartgym':    ['Smart Gym',     'AI + IoT equipment dashboard'],
  '/habits':      ['Habit Tracker', 'Behavioral AI & nudges'],
  '/buddy':       ['Gym Buddy',     'Your AI motivational companion'],
  '/pose':        ['Pose Analyzer', 'Motion efficiency scoring'],
  '/recommender': ['Recommender',   'Location-based gym suggestions'],
}

export default function Topbar() {
  const { pathname } = useLocation()
  const [title, sub] = titles[pathname] ?? ['FitAI', '']

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between shrink-0">
      <div>
        <h2 className="text-base font-semibold text-white">{title}</h2>
        <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
      </div>
    </header>
  )
}
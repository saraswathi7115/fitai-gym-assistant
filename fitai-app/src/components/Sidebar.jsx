import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Dumbbell, Salad, Wifi,
  CalendarCheck, MessageCircle, ScanFace, MapPin
} from 'lucide-react'

const links = [
  { to: '/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/trainer',     icon: Dumbbell,        label: 'AI Trainer' },
  { to: '/diet',        icon: Salad,           label: 'Dietician' },
  { to: '/smartgym',    icon: Wifi,            label: 'Smart Gym' },
  { to: '/habits',      icon: CalendarCheck,   label: 'Habit Tracker' },
  { to: '/buddy',       icon: MessageCircle,   label: 'Gym Buddy' },
  { to: '/pose',        icon: ScanFace,        label: 'Pose Analyzer' },
  { to: '/recommender', icon: MapPin,          label: 'Recommender' },
]

export default function Sidebar() {
  return (
    <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col py-5 px-3 shrink-0">
      <div className="px-3 mb-6">
        <h1 className="text-lg font-bold text-white">⚡ FitAI</h1>
        <p className="text-xs text-gray-400 mt-0.5">AI Fitness Assistant</p>
      </div>
      <nav className="flex flex-col gap-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
              ${isActive
                ? 'bg-violet-600 text-white font-medium'
                : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
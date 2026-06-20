import { useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'

import Dashboard from './pages/Dashboard'
import Trainer from './pages/Trainer'
import Dietician from './pages/Dietician'
import SmartGym from './pages/SmartGym'
import HabitTracker from './pages/HabitTracker'
import GymBuddy from './pages/GymBuddy'
import PoseAnalyzer from './pages/PoseAnalyzer'
import Recommender from './pages/Recommender'

export default function App() {
  const [poseData, setPoseData] = useState(null)

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar />

          <main className="flex-1 overflow-y-auto p-6">
            <Routes>

              <Route path="/" element={<Navigate to="/dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* 🔥 REAL AI CONNECTION */}
              <Route
                path="/trainer"
                element={<Trainer setPoseData={setPoseData} />}
              />

              <Route
                path="/pose"
                element={<PoseAnalyzer poseData={poseData} />}
              />

              <Route path="/diet" element={<Dietician />} />
              <Route path="/smartgym" element={<SmartGym />} />
              <Route path="/habits" element={<HabitTracker />} />
              <Route path="/buddy" element={<GymBuddy />} />
              <Route path="/recommender" element={<Recommender />} />

            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  )
}
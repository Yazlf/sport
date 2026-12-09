import { CalendarDays, Dumbbell, House, LineChart as ChartIcon, UserRound } from 'lucide-react'
import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import ExerciseDetail from './pages/ExerciseDetail'
import Exercises from './pages/Exercises'
import History from './pages/History'
import Home from './pages/Home'
import ProfilePage from './pages/ProfilePage'
import Progress from './pages/Progress'
import WorkoutPage from './pages/WorkoutPage'
import './App.css'

const NAV = [
  { to: '/', label: 'Accueil', Icon: House },
  { to: '/historique', label: 'Séances', Icon: CalendarDays },
  { to: '/progres', label: 'Progrès', Icon: ChartIcon },
  { to: '/exercices', label: 'Exercices', Icon: Dumbbell },
  { to: '/profil', label: 'Profil', Icon: UserRound },
]

export default function App() {
  return (
    <HashRouter>
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/seance/:id" element={<WorkoutPage />} />
          <Route path="/historique" element={<History />} />
          <Route path="/progres" element={<Progress />} />
          <Route path="/exercices" element={<Exercises />} />
          <Route path="/exercice/:id" element={<ExerciseDetail />} />
          <Route path="/profil" element={<ProfilePage />} />
        </Routes>
      </main>
      <nav className="tabbar">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className="tab">
            <Icon size={22} strokeWidth={2} aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>
    </HashRouter>
  )
}

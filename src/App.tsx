import { HashRouter, NavLink, Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import WorkoutPage from './pages/WorkoutPage'
import History from './pages/History'
import Exercises from './pages/Exercises'
import ProfilePage from './pages/ProfilePage'
import './App.css'

const NAV = [
  { to: '/', label: 'Accueil', icon: '🏠' },
  { to: '/historique', label: 'Historique', icon: '📅' },
  { to: '/exercices', label: 'Exercices', icon: '🏋️' },
  { to: '/profil', label: 'Profil', icon: '👤' },
]

export default function App() {
  return (
    <HashRouter>
      <main className="page">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/seance/:id" element={<WorkoutPage />} />
          <Route path="/historique" element={<History />} />
          <Route path="/exercices" element={<Exercises />} />
          <Route path="/profil" element={<ProfilePage />} />
        </Routes>
      </main>
      <nav className="tabbar">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="tab">
            <span className="tab-icon" aria-hidden>
              {n.icon}
            </span>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </HashRouter>
  )
}

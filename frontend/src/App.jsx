import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import MoviesPage from './pages/MoviesPage.jsx'
import MovieDetailPage from './pages/MovieDetailPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ReviewerPage from './pages/ReviewerPage.jsx'

function Header() {
  const { isAuthenticated, username, logout } = useAuth()

  return (
    <header className="site-header">
      <div>
        <Link to="/" className="site-title">Watchspect</Link>
        <p className="site-tagline">Movies worth your evening.</p>
      </div>
      <nav className="site-nav">
        <NavLink to="/" end>Movies</NavLink>
        {isAuthenticated ? (
          <>
            <span className="nav-user">{username}</span>
            <button type="button" className="button button-small" onClick={logout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app">
        <Header />
        <main className="site-main">
          <Routes>
            <Route path="/" element={<MoviesPage />} />
            <Route path="/movies/:id" element={<MovieDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reviews/:username" element={<ReviewerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}

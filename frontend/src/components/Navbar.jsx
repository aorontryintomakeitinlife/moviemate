import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const location = useLocation()

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          🎬 MovieMate
        </Link>
        <div className="navbar-links">
          <Link 
            to="/" 
            className={location.pathname === '/' ? 'active' : ''}
          >
            Home
          </Link>
          <Link 
            to="/movies" 
            className={location.pathname === '/movies' ? 'active' : ''}
          >
            Movies
          </Link>
          <Link 
            to="/tvshows" 
            className={location.pathname === '/tvshows' ? 'active' : ''}
          >
            TV Shows
          </Link>
          <Link 
            to="/recommendations" 
            className={location.pathname === '/recommendations' ? 'active' : ''}
          >
            Recommendations
          </Link>
        </div>
      </div>
    </nav>
  )
}

export default Navbar


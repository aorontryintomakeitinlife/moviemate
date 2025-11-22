import { Link } from 'react-router-dom'
import './Home.css'

function Home() {
  return (
    <div className="home">
      <div className="hero">
        <h1>🎬 Welcome to MovieMate</h1>
        <p className="subtitle">Track and manage your personal movie and TV show collection</p>
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>📽️ Movies</h3>
          <p>Add and track your favorite movies with ratings, reviews, and more</p>
          <Link to="/movies" className="btn btn-primary">View Movies</Link>
        </div>

        <div className="feature-card">
          <h3>📺 TV Shows</h3>
          <p>Track your TV show progress, episodes watched, and completion time</p>
          <Link to="/tvshows" className="btn btn-primary">View TV Shows</Link>
        </div>

        <div className="feature-card">
          <h3>✨ Recommendations</h3>
          <p>Get AI-powered recommendations based on your watch history</p>
          <Link to="/recommendations" className="btn btn-primary">Get Recommendations</Link>
        </div>
      </div>

      
    </div>
  )
}

export default Home


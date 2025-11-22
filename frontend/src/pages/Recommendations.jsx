import { useState, useEffect } from 'react'
import { recommendationsAPI, moviesAPI, tvShowsAPI } from '../services/api'
import './Recommendations.css'

function Recommendations() {
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecommendations()
  }, [])

  const loadRecommendations = async () => {
    setLoading(true)
    try {
      const response = await recommendationsAPI.getAll()
      const recs = response.data.recommendations || []
      
      // Fetch full details for each recommendation
      const detailedRecs = await Promise.all(
        recs.map(async (rec) => {
          try {
            if (rec.type === 'movie') {
              const movieResponse = await moviesAPI.getById(rec.id)
              return { ...movieResponse.data, type: 'movie' }
            } else {
              const tvshowResponse = await tvShowsAPI.getById(rec.id)
              return { ...tvshowResponse.data, type: 'tvshow' }
            }
          } catch (error) {
            console.error(`Error fetching ${rec.type} ${rec.id}:`, error)
            return null
          }
        })
      )
      
      setRecommendations(detailedRecs.filter(r => r !== null))
    } catch (error) {
      console.error('Error loading recommendations:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="recommendations-page">
      <div className="page-header">
        <h1>✨ Recommendations</h1>
        <button className="btn btn-primary" onClick={loadRecommendations}>
          Refresh Recommendations
        </button>
      </div>

      {loading ? (
        <div className="loading">Loading recommendations...</div>
      ) : recommendations.length === 0 ? (
        <div className="empty-state">
          <p>No recommendations available yet. Start rating your movies and TV shows to get personalized recommendations!</p>
        </div>
      ) : (
        <div className="grid">
          {recommendations.map((item) => (
            <div key={`${item.type}-${item.id}`} className="card recommendation-card">
              <div className="recommendation-header">
                <h3>{item.title}</h3>
                <span className="recommendation-badge">
                  {item.type === 'movie' ? '🎬 Movie' : '📺 TV Show'}
                </span>
              </div>
              
              <div className="recommendation-details">
                {item.director && <p><strong>Director:</strong> {item.director}</p>}
                {item.genre && <p><strong>Genre:</strong> {item.genre}</p>}
                {item.platform && <p><strong>Platform:</strong> {item.platform}</p>}
                {item.rating && (
                  <div className="rating">
                    <span className="stars">{'★'.repeat(Math.round(item.rating))}</span>
                    <span>{item.rating.toFixed(1)}/5</span>
                  </div>
                )}
              </div>

              {item.notes && (
                <div className="recommendation-notes">
                  <p>{item.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Recommendations


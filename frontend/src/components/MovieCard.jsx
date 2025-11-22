import { useState } from 'react'
import { moviesAPI } from '../services/api'
import ReviewModal from './ReviewModal'
import './MovieCard.css'

function MovieCard({ movie, onUpdate, onRefresh, onDelete }) {
  const [showReviewModal, setShowReviewModal] = useState(false)

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await moviesAPI.delete(movie.id)
        onDelete()
      } catch (error) {
        console.error('Error deleting movie:', error)
        alert('Failed to delete movie')
      }
    }
  }

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'watching':
        return 'badge-watching'
      case 'completed':
        return 'badge-completed'
      case 'wishlist':
        return 'badge-wishlist'
      default:
        return ''
    }
  }

  return (
    <>
      <div className="card movie-card">
        <div className="movie-header">
          <h3>{movie.title}</h3>
          <span className={`badge ${getStatusBadgeClass(movie.status)}`}>
            {movie.status}
          </span>
        </div>
        
        <div className="movie-details">
          {movie.director && <p><strong>Director:</strong> {movie.director}</p>}
          {movie.genre && <p><strong>Genre:</strong> {movie.genre}</p>}
          {movie.platform && <p><strong>Platform:</strong> {movie.platform}</p>}
          {movie.rating && (
            <div className="rating">
              <span className="stars">{'★'.repeat(Math.round(movie.rating))}</span>
              <span>{movie.rating.toFixed(1)}/5</span>
            </div>
          )}
        </div>

        {movie.notes && (
          <div className="movie-notes">
            <p>{movie.notes}</p>
          </div>
        )}

        <div className="movie-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowReviewModal(true)}
          >
            {movie.rating ? 'Update Review' : 'Add Review'}
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => onUpdate && onUpdate(movie)}
          >
            Edit
          </button>
          <button 
            className="btn btn-danger" 
            onClick={handleDelete}
          >
            Delete
          </button>
        </div>
      </div>

      {showReviewModal && (
        <ReviewModal
          contentType="movie"
          contentId={movie.id}
          existingRating={movie.rating}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            setShowReviewModal(false)
            if (onRefresh) {
              onRefresh()
            } else if (onUpdate) {
              onUpdate(movie)
            }
          }}
        />
      )}
    </>
  )
}

export default MovieCard


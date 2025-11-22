import { useState } from 'react'
import { tvShowsAPI, recommendationsAPI } from '../services/api'
import ReviewModal from './ReviewModal'
import './TVShowCard.css'

function TVShowCard({ tvshow, onUpdate, onRefresh, onDelete }) {
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [timeEstimate, setTimeEstimate] = useState(null)
  const [loadingEstimate, setLoadingEstimate] = useState(false)

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this TV show?')) {
      try {
        await tvShowsAPI.delete(tvshow.id)
        onDelete()
      } catch (error) {
        console.error('Error deleting TV show:', error)
        alert('Failed to delete TV show')
      }
    }
  }

  const handleGetTimeEstimate = async () => {
    setLoadingEstimate(true)
    try {
      const response = await recommendationsAPI.getTimeEstimate(tvshow.id)
      setTimeEstimate(response.data)
    } catch (error) {
      console.error('Error getting time estimate:', error)
    } finally {
      setLoadingEstimate(false)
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

  const progressPercentage = tvshow.total_episodes 
    ? (tvshow.episodes_watched / tvshow.total_episodes) * 100 
    : 0

  return (
    <>
      <div className="card tvshow-card">
        <div className="tvshow-header">
          <h3>{tvshow.title}</h3>
          <span className={`badge ${getStatusBadgeClass(tvshow.status)}`}>
            {tvshow.status}
          </span>
        </div>
        
        <div className="tvshow-details">
          {tvshow.director && <p><strong>Director:</strong> {tvshow.director}</p>}
          {tvshow.genre && <p><strong>Genre:</strong> {tvshow.genre}</p>}
          {tvshow.platform && <p><strong>Platform:</strong> {tvshow.platform}</p>}
          {tvshow.rating && (
            <div className="rating">
              <span className="stars">{'★'.repeat(Math.round(tvshow.rating))}</span>
              <span>{tvshow.rating.toFixed(1)}/5</span>
            </div>
          )}
        </div>

        {tvshow.total_episodes && (
          <div className="tvshow-progress">
            <div className="progress-info">
              <span>
                Episodes: {tvshow.episodes_watched} / {tvshow.total_episodes}
              </span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              >
                {progressPercentage > 10 && `${Math.round(progressPercentage)}%`}
              </div>
            </div>
          </div>
        )}

        {timeEstimate && (
          <div className="time-estimate">
            <p><strong>Time Estimate:</strong></p>
            <p>Remaining: {timeEstimate.remaining_episodes} episodes</p>
            <p>Estimated: {timeEstimate.estimated_hours.toFixed(1)} hours ({timeEstimate.estimated_days} days)</p>
          </div>
        )}

        {tvshow.notes && (
          <div className="tvshow-notes">
            <p>{tvshow.notes}</p>
          </div>
        )}

        <div className="tvshow-actions">
          <button 
            className="btn btn-primary" 
            onClick={() => setShowReviewModal(true)}
          >
            {tvshow.rating ? 'Update Review' : 'Add Review'}
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => onUpdate && onUpdate(tvshow)}
          >
            Edit
          </button>
          {tvshow.total_episodes && (
            <button 
              className="btn btn-secondary" 
              onClick={handleGetTimeEstimate}
              disabled={loadingEstimate}
            >
              {loadingEstimate ? 'Loading...' : 'Time Estimate'}
            </button>
          )}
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
          contentType="tvshow"
          contentId={tvshow.id}
          existingRating={tvshow.rating}
          onClose={() => setShowReviewModal(false)}
          onSuccess={() => {
            setShowReviewModal(false)
            if (onRefresh) {
              onRefresh()
            } else if (onUpdate) {
              onUpdate(tvshow)
            }
          }}
        />
      )}
    </>
  )
}

export default TVShowCard


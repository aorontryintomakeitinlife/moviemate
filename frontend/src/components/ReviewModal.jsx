import { useState } from 'react'
import { reviewsAPI } from '../services/api'
import './ReviewModal.css'

function ReviewModal({ contentType, contentId, existingRating, onClose, onSuccess }) {
  const [rating, setRating] = useState(existingRating || 0)
  const [reviewText, setReviewText] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await reviewsAPI.create({
        content_type: contentType,
        content_id: contentId,
        rating: parseFloat(rating),
        review_text: reviewText || null,
      })
      onSuccess()
    } catch (error) {
      console.error('Error creating review:', error)
      alert('Failed to save review')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Review</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Rating (0-5)</label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Review (Optional)</label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Write your review here..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReviewModal


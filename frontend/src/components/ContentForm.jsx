import { useState, useEffect } from 'react'
import './ContentForm.css'

function ContentForm({ 
  type, // 'movie' or 'tvshow'
  initialData = null, 
  onSubmit, 
  onCancel 
}) {
  const [formData, setFormData] = useState({
    title: '',
    director: '',
    genre: '',
    platform: '',
    status: 'wishlist',
    notes: '',
    ...(type === 'tvshow' && {
      episodes_watched: 0,
      total_episodes: '',
    }),
  })

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        director: initialData.director || '',
        genre: initialData.genre || '',
        platform: initialData.platform || '',
        status: initialData.status || 'wishlist',
        notes: initialData.notes || '',
        ...(type === 'tvshow' && {
          episodes_watched: initialData.episodes_watched || 0,
          total_episodes: initialData.total_episodes || '',
        }),
      })
    }
  }, [initialData, type])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name === 'episodes_watched' || name === 'total_episodes' 
        ? (value === '' ? '' : parseInt(value) || 0)
        : value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = {
      ...formData,
      ...(type === 'tvshow' && {
        total_episodes: formData.total_episodes ? parseInt(formData.total_episodes) : null,
      }),
    }
    onSubmit(data)
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{initialData ? 'Edit' : 'Add'} {type === 'movie' ? 'Movie' : 'TV Show'}</h2>
          <button className="close-btn" onClick={onCancel}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Director</label>
            <input
              type="text"
              name="director"
              value={formData.director}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Genre</label>
            <input
              type="text"
              name="genre"
              value={formData.genre}
              onChange={handleChange}
              placeholder="e.g., Action, Drama, Comedy"
            />
          </div>

          <div className="form-group">
            <label>Platform</label>
            <input
              type="text"
              name="platform"
              value={formData.platform}
              onChange={handleChange}
              placeholder="e.g., Netflix, Prime, Hulu"
            />
          </div>

          <div className="form-group">
            <label>Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="wishlist">Wishlist</option>
              <option value="watching">Watching</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {type === 'tvshow' && (
            <>
              <div className="form-group">
                <label>Episodes Watched</label>
                <input
                  type="number"
                  name="episodes_watched"
                  value={formData.episodes_watched}
                  onChange={handleChange}
                  min="0"
                />
              </div>

              <div className="form-group">
                <label>Total Episodes</label>
                <input
                  type="number"
                  name="total_episodes"
                  value={formData.total_episodes}
                  onChange={handleChange}
                  min="1"
                  placeholder="Leave empty if unknown"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              placeholder="Any additional notes..."
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {initialData ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ContentForm


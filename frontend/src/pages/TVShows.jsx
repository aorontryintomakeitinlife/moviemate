import { useState, useEffect } from 'react'
import { tvShowsAPI } from '../services/api'
import TVShowCard from '../components/TVShowCard'
import ContentForm from '../components/ContentForm'
import './TVShows.css'

function TVShows() {
  const [tvshows, setTvshows] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingTVShow, setEditingTVShow] = useState(null)
  const [filters, setFilters] = useState({
    genre: '',
    platform: '',
    status: '',
    sort_by: '',
  })

  useEffect(() => {
    loadTVShows()
  }, [filters])

  const loadTVShows = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.genre) params.genre = filters.genre
      if (filters.platform) params.platform = filters.platform
      if (filters.status) params.status = filters.status
      if (filters.sort_by) params.sort_by = filters.sort_by

      const response = await tvShowsAPI.getAll(params)
      setTvshows(response.data)
    } catch (error) {
      console.error('Error loading TV shows:', error)
      alert('Failed to load TV shows')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingTVShow(null)
    setShowForm(true)
  }

  const handleEdit = (tvshow) => {
    setEditingTVShow(tvshow)
    setShowForm(true)
  }

  const handleSubmit = async (data) => {
    try {
      if (editingTVShow) {
        await tvShowsAPI.update(editingTVShow.id, data)
      } else {
        await tvShowsAPI.create(data)
      }
      setShowForm(false)
      setEditingTVShow(null)
      loadTVShows()
    } catch (error) {
      console.error('Error saving TV show:', error)
      alert('Failed to save TV show')
    }
  }

  const handleDelete = () => {
    loadTVShows()
  }

  const handleRefresh = () => {
    loadTVShows()
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <div className="tvshows-page">
      <div className="page-header">
        <h1>My TV Shows</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add TV Show
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="text"
          name="genre"
          placeholder="Filter by genre..."
          value={filters.genre}
          onChange={handleFilterChange}
        />
        <input
          type="text"
          name="platform"
          placeholder="Filter by platform..."
          value={filters.platform}
          onChange={handleFilterChange}
        />
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
        >
          <option value="">All Statuses</option>
          <option value="wishlist">Wishlist</option>
          <option value="watching">Watching</option>
          <option value="completed">Completed</option>
        </select>
        <select
          name="sort_by"
          value={filters.sort_by}
          onChange={handleFilterChange}
        >
          <option value="">Sort by...</option>
          <option value="title">Title</option>
          <option value="rating">Rating</option>
          <option value="date_added">Date Added</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading TV shows...</div>
      ) : tvshows.length === 0 ? (
        <div className="empty-state">
          <p>No TV shows found. Add your first TV show to get started!</p>
        </div>
      ) : (
        <div className="grid">
          {tvshows.map(tvshow => (
            <TVShowCard
              key={tvshow.id}
              tvshow={tvshow}
              onUpdate={handleEdit}
              onRefresh={handleRefresh}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ContentForm
          type="tvshow"
          initialData={editingTVShow}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingTVShow(null)
          }}
        />
      )}
    </div>
  )
}

export default TVShows


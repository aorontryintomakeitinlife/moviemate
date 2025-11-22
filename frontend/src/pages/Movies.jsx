import { useState, useEffect } from 'react'
import { moviesAPI } from '../services/api'
import MovieCard from '../components/MovieCard'
import ContentForm from '../components/ContentForm'
import './Movies.css'

function Movies() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingMovie, setEditingMovie] = useState(null)
  const [filters, setFilters] = useState({
    genre: '',
    platform: '',
    status: '',
    sort_by: '',
  })

  useEffect(() => {
    loadMovies()
  }, [filters])

  const loadMovies = async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.genre) params.genre = filters.genre
      if (filters.platform) params.platform = filters.platform
      if (filters.status) params.status = filters.status
      if (filters.sort_by) params.sort_by = filters.sort_by

      const response = await moviesAPI.getAll(params)
      setMovies(response.data)
    } catch (error) {
      console.error('Error loading movies:', error)
      alert('Failed to load movies')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingMovie(null)
    setShowForm(true)
  }

  const handleEdit = (movie) => {
    setEditingMovie(movie)
    setShowForm(true)
  }

  const handleSubmit = async (data) => {
    try {
      if (editingMovie) {
        await moviesAPI.update(editingMovie.id, data)
      } else {
        await moviesAPI.create(data)
      }
      setShowForm(false)
      setEditingMovie(null)
      loadMovies()
    } catch (error) {
      console.error('Error saving movie:', error)
      alert('Failed to save movie')
    }
  }

  const handleDelete = () => {
    loadMovies()
  }

  const handleRefresh = () => {
    loadMovies()
  }

  const handleFilterChange = (e) => {
    const { name, value } = e.target
    setFilters(prev => ({
      ...prev,
      [name]: value
    }))
  }

  return (
    <div className="movies-page">
      <div className="page-header">
        <h1>My Movies</h1>
        <button className="btn btn-primary" onClick={handleAdd}>
          + Add Movie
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
        <div className="loading">Loading movies...</div>
      ) : movies.length === 0 ? (
        <div className="empty-state">
          <p>No movies found. Add your first movie to get started!</p>
        </div>
      ) : (
        <div className="grid">
          {movies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onUpdate={handleEdit}
              onRefresh={handleRefresh}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showForm && (
        <ContentForm
          type="movie"
          initialData={editingMovie}
          onSubmit={handleSubmit}
          onCancel={() => {
            setShowForm(false)
            setEditingMovie(null)
          }}
        />
      )}
    </div>
  )
}

export default Movies


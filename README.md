# MovieMate 🎬

A modern web application for tracking and managing your personal movie and TV show collection.

## Features

- ✅ Add movies and TV shows with detailed information (title, director, genre, platform, status)
- ✅ Track viewing progress for TV shows (episodes watched)
- ✅ Rate and review content after watching
- ✅ Filter and sort by genre, platform, or status
- ✅ AI-powered recommendations based on watch history
- ✅ Time estimation for TV show completion

## Tech Stack

- **Frontend**: React.js with Vite, React Router
- **Backend**: FastAPI (Python)
- **Database**: SQLite

## Getting Started

### Quick Start with Docker (Recommended)

The easiest way to run MovieMate is using Docker:

```bash
# Build and start all services
docker-compose up --build

# Or use the quick start script
./docker-start.sh
```

Access the app:
- Frontend: http://localhost
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions with Docker and Jenkins.

### Manual Setup

### Prerequisites

- Python 3.8+
- Node.js 16+
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run the backend server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
moviemaker/
├── backend/
│   ├── main.py          # FastAPI application
│   ├── models.py        # Database models
│   ├── schemas.py       # Pydantic schemas
│   ├── database.py      # Database configuration
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API service layer
│   │   └── App.jsx      # Main app component
│   └── package.json     # Node dependencies
└── README.md
```

## Usage

1. Start both the backend and frontend servers
2. Open `http://localhost:5173` in your browser
3. Navigate to Movies or TV Shows to start adding content
4. Use the filter and sort options to organize your collection
5. Check the Recommendations page for personalized suggestions

## API Endpoints

### Movies
- `GET /api/movies` - Get all movies (with filters)
- `POST /api/movies` - Create a new movie
- `GET /api/movies/{id}` - Get a specific movie
- `PUT /api/movies/{id}` - Update a movie
- `DELETE /api/movies/{id}` - Delete a movie

### TV Shows
- `GET /api/tvshows` - Get all TV shows (with filters)
- `POST /api/tvshows` - Create a new TV show
- `GET /api/tvshows/{id}` - Get a specific TV show
- `PUT /api/tvshows/{id}` - Update a TV show
- `DELETE /api/tvshows/{id}` - Delete a TV show

### Reviews
- `POST /api/reviews` - Create a review
- `GET /api/reviews/{content_type}/{content_id}` - Get reviews for content

### Recommendations
- `GET /api/recommendations` - Get personalized recommendations
- `GET /api/tvshows/{id}/time-estimate` - Get time estimate for TV show

## Optional AI Features

The app includes basic recommendation algorithms. For more advanced AI features (like OpenAI integration for review generation), you can extend the backend with additional endpoints.

## License

MIT


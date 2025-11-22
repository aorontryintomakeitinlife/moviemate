from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import uvicorn

from database import SessionLocal, engine, Base
from models import Movie, TVShow, Review
from schemas import (
    MovieCreate, MovieUpdate, MovieResponse,
    TVShowCreate, TVShowUpdate, TVShowResponse,
    ReviewCreate, ReviewResponse,
    ContentFilter
)

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="MovieMate API", version="1.0.0")

# CORS middleware
# Allow origins from environment variable or default to localhost
# In Docker, frontend is served on port 80, so we allow that
import os
allowed_origins = os.getenv(
    "CORS_ORIGINS", 
    "http://localhost:5173,http://localhost:3000,http://localhost"
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency to get DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ========== MOVIE ENDPOINTS ==========

@app.post("/api/movies", response_model=MovieResponse)
def create_movie(movie: MovieCreate, db: Session = Depends(get_db)):
    db_movie = Movie(**movie.dict())
    db.add(db_movie)
    db.commit()
    db.refresh(db_movie)
    return db_movie


@app.get("/api/movies", response_model=List[MovieResponse])
def get_movies(
    genre: Optional[str] = None,
    platform: Optional[str] = None,
    status: Optional[str] = None,
    sort_by: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Movie)
    
    if genre:
        query = query.filter(Movie.genre.ilike(f"%{genre}%"))
    if platform:
        query = query.filter(Movie.platform.ilike(f"%{platform}%"))
    if status:
        query = query.filter(Movie.status == status)
    
    if sort_by:
        if sort_by == "title":
            query = query.order_by(Movie.title)
        elif sort_by == "rating":
            query = query.order_by(Movie.rating.desc().nulls_last())
        elif sort_by == "date_added":
            query = query.order_by(Movie.date_added.desc())
    
    return query.all()


@app.get("/api/movies/{movie_id}", response_model=MovieResponse)
def get_movie(movie_id: int, db: Session = Depends(get_db)):
    movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    return movie


@app.put("/api/movies/{movie_id}", response_model=MovieResponse)
def update_movie(movie_id: int, movie_update: MovieUpdate, db: Session = Depends(get_db)):
    db_movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not db_movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    for key, value in movie_update.dict(exclude_unset=True).items():
        setattr(db_movie, key, value)
    
    db.commit()
    db.refresh(db_movie)
    return db_movie


@app.delete("/api/movies/{movie_id}")
def delete_movie(movie_id: int, db: Session = Depends(get_db)):
    db_movie = db.query(Movie).filter(Movie.id == movie_id).first()
    if not db_movie:
        raise HTTPException(status_code=404, detail="Movie not found")
    
    db.delete(db_movie)
    db.commit()
    return {"message": "Movie deleted successfully"}


# ========== TV SHOW ENDPOINTS ==========

@app.post("/api/tvshows", response_model=TVShowResponse)
def create_tvshow(tvshow: TVShowCreate, db: Session = Depends(get_db)):
    db_tvshow = TVShow(**tvshow.dict())
    db.add(db_tvshow)
    db.commit()
    db.refresh(db_tvshow)
    return db_tvshow


@app.get("/api/tvshows", response_model=List[TVShowResponse])
def get_tvshows(
    genre: Optional[str] = None,
    platform: Optional[str] = None,
    status: Optional[str] = None,
    sort_by: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(TVShow)
    
    if genre:
        query = query.filter(TVShow.genre.ilike(f"%{genre}%"))
    if platform:
        query = query.filter(TVShow.platform.ilike(f"%{platform}%"))
    if status:
        query = query.filter(TVShow.status == status)
    
    if sort_by:
        if sort_by == "title":
            query = query.order_by(TVShow.title)
        elif sort_by == "rating":
            query = query.order_by(TVShow.rating.desc().nulls_last())
        elif sort_by == "date_added":
            query = query.order_by(TVShow.date_added.desc())
    
    return query.all()


@app.get("/api/tvshows/{tvshow_id}", response_model=TVShowResponse)
def get_tvshow(tvshow_id: int, db: Session = Depends(get_db)):
    tvshow = db.query(TVShow).filter(TVShow.id == tvshow_id).first()
    if not tvshow:
        raise HTTPException(status_code=404, detail="TV Show not found")
    return tvshow


@app.put("/api/tvshows/{tvshow_id}", response_model=TVShowResponse)
def update_tvshow(tvshow_id: int, tvshow_update: TVShowUpdate, db: Session = Depends(get_db)):
    db_tvshow = db.query(TVShow).filter(TVShow.id == tvshow_id).first()
    if not db_tvshow:
        raise HTTPException(status_code=404, detail="TV Show not found")
    
    for key, value in tvshow_update.dict(exclude_unset=True).items():
        setattr(db_tvshow, key, value)
    
    db.commit()
    db.refresh(db_tvshow)
    return db_tvshow


@app.delete("/api/tvshows/{tvshow_id}")
def delete_tvshow(tvshow_id: int, db: Session = Depends(get_db)):
    db_tvshow = db.query(TVShow).filter(TVShow.id == tvshow_id).first()
    if not db_tvshow:
        raise HTTPException(status_code=404, detail="TV Show not found")
    
    db.delete(db_tvshow)
    db.commit()
    return {"message": "TV Show deleted successfully"}


# ========== REVIEW ENDPOINTS ==========

@app.post("/api/reviews", response_model=ReviewResponse)
def create_review(review: ReviewCreate, db: Session = Depends(get_db)):
    db_review = Review(**review.dict())
    db.add(db_review)
    
    # Update rating on the content
    if review.content_type == "movie":
        movie = db.query(Movie).filter(Movie.id == review.content_id).first()
        if movie:
            movie.rating = review.rating
    elif review.content_type == "tvshow":
        tvshow = db.query(TVShow).filter(TVShow.id == review.content_id).first()
        if tvshow:
            tvshow.rating = review.rating
    
    db.commit()
    db.refresh(db_review)
    return db_review


@app.get("/api/reviews/{content_type}/{content_id}", response_model=List[ReviewResponse])
def get_reviews(content_type: str, content_id: int, db: Session = Depends(get_db)):
    return db.query(Review).filter(
        Review.content_type == content_type,
        Review.content_id == content_id
    ).all()


# ========== AI ENDPOINTS (Optional) ==========

@app.get("/api/recommendations")
def get_recommendations(db: Session = Depends(get_db)):
    """Get recommendations based on watch history and ratings"""
    # Get highly rated content
    top_movies = db.query(Movie).filter(
        Movie.rating >= 4,
        Movie.status == "completed"
    ).order_by(Movie.rating.desc()).limit(5).all()
    
    top_tvshows = db.query(TVShow).filter(
        TVShow.rating >= 4,
        TVShow.status == "completed"
    ).order_by(TVShow.rating.desc()).limit(5).all()
    
    # Simple recommendation: suggest similar genres
    recommendations = []
    for movie in top_movies:
        similar = db.query(Movie).filter(
            Movie.genre.ilike(f"%{movie.genre}%"),
            Movie.id != movie.id,
            Movie.status != "completed"
        ).limit(2).all()
        recommendations.extend(similar)
    
    for tvshow in top_tvshows:
        similar = db.query(TVShow).filter(
            TVShow.genre.ilike(f"%{tvshow.genre}%"),
            TVShow.id != tvshow.id,
            TVShow.status != "completed"
        ).limit(2).all()
        recommendations.extend(similar)
    
    return {"recommendations": [{"type": "movie" if isinstance(r, Movie) else "tvshow", "id": r.id, "title": r.title} for r in recommendations[:10]]}


@app.get("/api/tvshows/{tvshow_id}/time-estimate")
def estimate_completion_time(tvshow_id: int, db: Session = Depends(get_db)):
    """Estimate time to complete a TV show based on watching habits"""
    tvshow = db.query(TVShow).filter(TVShow.id == tvshow_id).first()
    if not tvshow:
        raise HTTPException(status_code=404, detail="TV Show not found")
    
    if tvshow.total_episodes and tvshow.episodes_watched:
        remaining_episodes = tvshow.total_episodes - tvshow.episodes_watched
        # Assume average episode length of 45 minutes
        avg_episode_length = 45
        total_minutes = remaining_episodes * avg_episode_length
        
        # Estimate based on watching habits (assuming 2 hours per day)
        hours_per_day = 2
        days_to_complete = (total_minutes / 60) / hours_per_day
        
        return {
            "remaining_episodes": remaining_episodes,
            "estimated_hours": total_minutes / 60,
            "estimated_days": round(days_to_complete, 1)
        }
    
    return {"message": "Insufficient data to estimate completion time"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)


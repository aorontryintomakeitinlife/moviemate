from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class Movie(Base):
    __tablename__ = "movies"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    director = Column(String)
    genre = Column(String, index=True)
    platform = Column(String, index=True)
    status = Column(String, default="wishlist")  # watching, completed, wishlist
    rating = Column(Float, nullable=True)
    date_added = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, nullable=True)
    
    reviews = relationship("Review", back_populates="movie", cascade="all, delete-orphan")


class TVShow(Base):
    __tablename__ = "tvshows"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    director = Column(String)
    genre = Column(String, index=True)
    platform = Column(String, index=True)
    status = Column(String, default="wishlist")  # watching, completed, wishlist
    rating = Column(Float, nullable=True)
    episodes_watched = Column(Integer, default=0)
    total_episodes = Column(Integer, nullable=True)
    date_added = Column(DateTime, default=datetime.utcnow)
    notes = Column(Text, nullable=True)
    
    reviews = relationship("Review", back_populates="tvshow", cascade="all, delete-orphan")


class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(Integer, primary_key=True, index=True)
    content_type = Column(String, nullable=False)  # "movie" or "tvshow"
    content_id = Column(Integer, nullable=False)
    rating = Column(Float, nullable=False)
    review_text = Column(Text, nullable=True)
    date_created = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    movie_id = Column(Integer, ForeignKey("movies.id"), nullable=True)
    tvshow_id = Column(Integer, ForeignKey("tvshows.id"), nullable=True)
    
    movie = relationship("Movie", back_populates="reviews")
    tvshow = relationship("TVShow", back_populates="reviews")


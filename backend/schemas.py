from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


# ========== MOVIE SCHEMAS ==========

class MovieBase(BaseModel):
    title: str
    director: Optional[str] = None
    genre: Optional[str] = None
    platform: Optional[str] = None
    status: str = "wishlist"  # watching, completed, wishlist
    notes: Optional[str] = None


class MovieCreate(MovieBase):
    pass


class MovieUpdate(BaseModel):
    title: Optional[str] = None
    director: Optional[str] = None
    genre: Optional[str] = None
    platform: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[float] = Field(None, ge=0, le=5)
    notes: Optional[str] = None


class MovieResponse(MovieBase):
    id: int
    rating: Optional[float] = None
    date_added: datetime
    
    class Config:
        from_attributes = True


# ========== TV SHOW SCHEMAS ==========

class TVShowBase(BaseModel):
    title: str
    director: Optional[str] = None
    genre: Optional[str] = None
    platform: Optional[str] = None
    status: str = "wishlist"  # watching, completed, wishlist
    episodes_watched: int = 0
    total_episodes: Optional[int] = None
    notes: Optional[str] = None


class TVShowCreate(TVShowBase):
    pass


class TVShowUpdate(BaseModel):
    title: Optional[str] = None
    director: Optional[str] = None
    genre: Optional[str] = None
    platform: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[float] = Field(None, ge=0, le=5)
    episodes_watched: Optional[int] = None
    total_episodes: Optional[int] = None
    notes: Optional[str] = None


class TVShowResponse(TVShowBase):
    id: int
    rating: Optional[float] = None
    date_added: datetime
    
    class Config:
        from_attributes = True


# ========== REVIEW SCHEMAS ==========

class ReviewCreate(BaseModel):
    content_type: str  # "movie" or "tvshow"
    content_id: int
    rating: float = Field(..., ge=0, le=5)
    review_text: Optional[str] = None


class ReviewResponse(BaseModel):
    id: int
    content_type: str
    content_id: int
    rating: float
    review_text: Optional[str] = None
    date_created: datetime
    
    class Config:
        from_attributes = True


# ========== FILTER SCHEMAS ==========

class ContentFilter(BaseModel):
    genre: Optional[str] = None
    platform: Optional[str] = None
    status: Optional[str] = None
    sort_by: Optional[str] = None


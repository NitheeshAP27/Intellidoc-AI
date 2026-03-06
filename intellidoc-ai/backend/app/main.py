from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.logging import setup_logging
from app.core.database import engine
from app.models.base import Base
# ensure models are loaded before create_all
from app.models import document
from app.routes import upload, analyze, ask, evaluation
from app.middleware.error_handler import global_exception_handler, value_error_handler

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup structured logging
    setup_logging()
    
    # Create database tables
    Base.metadata.create_all(bind=engine)
    
    yield
    # Cleanup tasks

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], # Next.js frontend port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Exception handlers
app.add_exception_handler(Exception, global_exception_handler)
app.add_exception_handler(ValueError, value_error_handler)

# Routers
app.include_router(upload.router, prefix=f"{settings.API_V1_STR}/upload", tags=["Upload"])
app.include_router(analyze.router, prefix=f"{settings.API_V1_STR}/analyze", tags=["Analyze"])
app.include_router(ask.router, prefix=f"{settings.API_V1_STR}/ask", tags=["RAG"])
app.include_router(evaluation.router, prefix=f"{settings.API_V1_STR}/evaluation", tags=["Evaluation"])

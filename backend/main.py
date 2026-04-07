from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from database import engine, Base
from routers import auth_router, complaints_router
import models
import os
from dotenv import load_dotenv

# Load SMTP credentials from .env
load_dotenv()

# Create tables
Base.metadata.create_all(bind=engine)

# Directory paths
BASE_DIR = os.path.dirname(__file__)
UPLOADS_DIR = os.path.join(BASE_DIR, "uploads")
STATIC_DIR = os.path.join(BASE_DIR, "static")
os.makedirs(UPLOADS_DIR, exist_ok=True)

app = FastAPI(title="Smart Grievance UI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Serve uploaded complaint attachments ──────────────────────────────────────
app.mount("/uploads", StaticFiles(directory=UPLOADS_DIR), name="uploads")

# ── API routes (all prefixed /api) ────────────────────────────────────────────
app.include_router(auth_router.router, prefix="/api")
app.include_router(complaints_router.router, prefix="/api")

# ── Serve built React frontend (single-URL mode) ──────────────────────────────
if os.path.isdir(STATIC_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(STATIC_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def serve_spa(full_path: str, request: Request):
        # 1. Check if the path is a real file in static/ directory
        file_path = os.path.join(STATIC_DIR, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)

        # 2. If it is not a file, default to index.html so React Router handles the routing.
        index = os.path.join(STATIC_DIR, "index.html")
        if os.path.isfile(index):
            return FileResponse(index)

        return {"detail": "Frontend not built yet. Run: npm run build"}


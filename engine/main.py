from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from engine.config import settings
from engine.api.voices import router as voices_router

app = FastAPI(title="FORMANT Engine", version=settings.engine_version)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins=["*"]
,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/system/info")
def system_info():
    return {
        "app": settings.app_name,
        "engine_version": settings.engine_version,
        "status": "running",
        "data_dir": str(settings.data_dir),
        "projects_dir": str(settings.resolved_projects_dir),
    }

app.include_router(voices_router)

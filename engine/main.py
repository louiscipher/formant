from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FORMANT Engine", version="0.1.0")

# Dev-only CORS (Tauri dev server hits the API)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/system/info")
def system_info():
    # Keep this minimal for now; later we’ll add GPU detection + versions
    return {
        "app": "FORMANT",
        "engine_version": "0.1.0",
        "status": "running",
    }

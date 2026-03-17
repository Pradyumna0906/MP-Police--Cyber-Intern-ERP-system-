import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from progress_analyzer import router as progress_router
from batch_analysis import router as batch_router

load_dotenv()

app = FastAPI(
    title="MP Police Cyber Internship - AI Analytics Service",
    description="AI-powered analytics for internship progress evaluation",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "AI Analytics Service",
        "version": "1.0.0",
    }


app.include_router(progress_router, prefix="/api/analyze", tags=["Analysis"])
app.include_router(batch_router, prefix="/api/batch", tags=["Batch Analysis"])

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("AI_SERVICE_PORT", "8000")),
        reload=os.getenv("NODE_ENV", "development") == "development",
    )

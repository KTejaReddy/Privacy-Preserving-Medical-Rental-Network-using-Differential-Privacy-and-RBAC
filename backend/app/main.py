import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.core.security import get_security_headers
from app.seed import seed_database

from app.routes import equipment, rentals, users, analytics, audit, notifications, security, privacy, developer

app = FastAPI(
    title=settings.APP_NAME,
    description="Enterprise-grade, privacy-preserving medical equipment rental platform. "
    "MediShare Secure enables healthcare facilities to rent medical equipment with "
    "differential privacy guarantees, role-based access control, and comprehensive audit trails. "
    "Built with FastAPI and SQLAlchemy, featuring Laplace mechanism-based differential privacy.",
    version=settings.APP_VERSION,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    for key, value in get_security_headers().items():
        response.headers[key] = value
    return response


@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = round(time.time() - start_time, 4)
    response.headers["X-Process-Time"] = str(process_time)
    return response


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": f"Internal server error: {str(exc)}"},
    )


@app.on_event("startup")
def startup_event():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from app.models.user import User
        count = db.query(User).count()
        if count == 0:
            seed_database(db)
    finally:
        db.close()


app.include_router(equipment.router)
app.include_router(rentals.router)
app.include_router(users.router)
app.include_router(analytics.router)
app.include_router(audit.router)
app.include_router(notifications.router)
app.include_router(security.router)
app.include_router(privacy.router)
app.include_router(developer.router)


@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "version": settings.APP_VERSION,
        "app_name": settings.APP_NAME,
        "database": "connected",
        "message": "MediShare Secure API is running. Privacy-preserving medical equipment rental platform.",
    }


@app.get("/health")
def health_check_detailed():
    return {
        "success": True,
        "message": "All systems operational",
        "data": {
            "status": "healthy",
            "version": settings.APP_VERSION,
            "app_name": settings.APP_NAME,
            "database": "connected",
            "demo_mode": settings.DEMO_MODE,
        },
    }

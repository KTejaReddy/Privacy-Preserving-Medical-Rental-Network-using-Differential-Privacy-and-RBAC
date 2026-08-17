from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Any, Dict, Optional, List
import time

class APIResponseModel(BaseModel):
    success: bool
    data: Optional[Any] = None
    message: str
    errors: Optional[List[Dict[str, Any]]] = None
    timestamp: float
    request_id: Optional[str] = None

class AppException(Exception):
    def __init__(self, status_code: int, message: str, errors: Optional[List[Dict[str, Any]]] = None):
        self.status_code = status_code
        self.message = message
        self.errors = errors

def setup_exception_handlers(app: FastAPI):
    @app.exception_handler(AppException)
    async def app_exception_handler(request: Request, exc: AppException):
        return JSONResponse(
            status_code=exc.status_code,
            content=APIResponseModel(
                success=False,
                message=exc.message,
                errors=exc.errors,
                timestamp=time.time(),
                request_id=request.state.request_id if hasattr(request.state, 'request_id') else None
            ).model_dump()
        )

    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        # Log the exception here
        return JSONResponse(
            status_code=500,
            content=APIResponseModel(
                success=False,
                message="Internal Server Error",
                timestamp=time.time(),
                request_id=request.state.request_id if hasattr(request.state, 'request_id') else None
            ).model_dump()
        )

from fastapi import APIRouter

api_router = APIRouter()

# Example of how business routers will be included:
# from app.api.endpoints import equipment, rentals, users
# api_router.include_router(equipment.router, prefix="/equipment", tags=["Equipment"])
# api_router.include_router(rentals.router, prefix="/rentals", tags=["Rentals"])

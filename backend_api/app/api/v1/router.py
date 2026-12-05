from fastapi import APIRouter

from app.api.v1.endpoints import (
    admin_bpom,
    admin_catalog,
    ai_status,
    assessments,
    assistant,
    auth,
    barcodes,
    beauty_world,
    bpom,
    collections,
    evidence,
    formula,
    health,
    ingredients,
    products,
    profiles,
    progress,
    recommendations,
    routines,
    scans,
    skin_analysis,
    skin_assessment,
    skin_profile,
    users,
)

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(profiles.router)
api_router.include_router(products.router)
api_router.include_router(ingredients.router)
api_router.include_router(assessments.router)
api_router.include_router(scans.router)
api_router.include_router(barcodes.router)
api_router.include_router(bpom.router)
api_router.include_router(admin_bpom.router)
api_router.include_router(admin_catalog.router)
api_router.include_router(skin_assessment.router)
api_router.include_router(skin_analysis.router)
api_router.include_router(skin_profile.router)
api_router.include_router(progress.router)
api_router.include_router(assistant.router)
api_router.include_router(ai_status.router)
api_router.include_router(beauty_world.router)
api_router.include_router(collections.router)
api_router.include_router(routines.router)
api_router.include_router(evidence.router)
api_router.include_router(formula.router)
api_router.include_router(recommendations.router)

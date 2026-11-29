from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core.config import settings
from .core.database import create_all_tables

# Importar los models los registra en SQLModel.metadata (necesario para create_all).
from .modules.usuarios import models as _usuarios_models
from .modules.categorias import models as _categorias_models
from .modules.productos import models as _productos_models
from .modules.pedidos import models as _pedidos_models

from .modules.auth.router import router as auth_router
from .modules.usuarios.router import router as usuarios_router
from .modules.categorias.router import router as categorias_router
from .modules.productos.router import router as productos_router
from .modules.pedidos.router import router as pedidos_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_all_tables()
    yield


app = FastAPI(
    title="Food Store API",
    description="API REST del Trabajo Práctico Integrador - Programación 4",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_ORIGIN],
    allow_credentials=True,  
    allow_methods=["*"],
    allow_headers=["*"],
)

api_router = APIRouter(prefix="/api/v1")


@api_router.get("/health", tags=["Health"])
def health() -> dict[str, str]:
    return {"status": "ok"}


# Los routers de cada módulo
api_router.include_router(auth_router)
api_router.include_router(usuarios_router)
api_router.include_router(categorias_router)
api_router.include_router(productos_router)
api_router.include_router(pedidos_router)

app.include_router(api_router)


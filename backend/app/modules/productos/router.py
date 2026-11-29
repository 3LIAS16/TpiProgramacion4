from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from ...core.deps import require_role
from ..categorias.service import CategoriaNoEncontrada
from ..usuarios.models import Usuario
from .schemas import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from .service import ProductoNoEncontrado, ProductoService
from .unit_of_work import ProductoUnitOfWork

router = APIRouter(prefix="/productos", tags=["Productos"])

AdminDep = Depends(require_role(["admin"]))


def get_producto_service() -> ProductoService:
    return ProductoService(ProductoUnitOfWork())


def _404(exc: Exception) -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("", response_model=ProductosPaginados)
def listar_productos(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None, description="Busca en el nombre"),
    categoria_id: Optional[int] = None,
    disponible: Optional[bool] = None,
    service: ProductoService = Depends(get_producto_service),
):
    return service.listar(skip, limit, search, categoria_id, disponible)


@router.get(
    "/{producto_id}",
    response_model=ProductoRead,
    responses={404: {"description": "Producto no encontrado"}},
)
def obtener_producto(
    producto_id: int, service: ProductoService = Depends(get_producto_service)
):
    try:
        return service.obtener(producto_id)
    except ProductoNoEncontrado as exc:
        raise _404(exc)


@router.post(
    "",
    response_model=ProductoRead,
    status_code=status.HTTP_201_CREATED,
    responses={404: {"description": "Categoría inexistente o dada de baja"}},
)
def crear_producto(
    data: ProductoCreate,
    _admin: Usuario = AdminDep,
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.crear(data)
    except CategoriaNoEncontrada as exc:
        raise _404(exc)


@router.put(
    "/{producto_id}",
    response_model=ProductoRead,
    responses={404: {"description": "Producto o categoría no encontrados"}},
)
def actualizar_producto(
    producto_id: int,
    data: ProductoUpdate,
    _admin: Usuario = AdminDep,
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.actualizar(producto_id, data)
    except (ProductoNoEncontrado, CategoriaNoEncontrada) as exc:
        raise _404(exc)


@router.patch(
    "/{producto_id}/stock",
    response_model=ProductoRead,
    responses={404: {"description": "Producto no encontrado"}},
)
def actualizar_stock(
    producto_id: int,
    data: ProductoStockUpdate,
    _admin: Usuario = AdminDep,
    service: ProductoService = Depends(get_producto_service),
):
    try:
        return service.actualizar_stock(producto_id, data)
    except ProductoNoEncontrado as exc:
        raise _404(exc)


@router.delete(
    "/{producto_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"description": "Producto no encontrado"}},
)
def eliminar_producto(
    producto_id: int,
    _admin: Usuario = AdminDep,
    service: ProductoService = Depends(get_producto_service),
):
    try:
        service.eliminar(producto_id)
    except ProductoNoEncontrado as exc:
        raise _404(exc)
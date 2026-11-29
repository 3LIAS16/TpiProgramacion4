from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status

from ...core.deps import get_current_active_user, require_role
from ..productos.service import ProductoNoEncontrado
from ..usuarios.models import Usuario
from .schemas import (
    CambioEstado,
    EstadoPedido,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from .service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoDisponible,
    ProductoRepetido,
    StockInsuficiente,
    TransicionInvalida,
)
from .unit_of_work import PedidoUnitOfWork

router = APIRouter(prefix="/pedidos", tags=["Pedidos"])

AdminDep = Depends(require_role(["admin"]))

# Excepción de dominio → código HTTP (tabla del enunciado).
_STATUS_POR_ERROR: dict[type[Exception], int] = {
    PedidoNoEncontrado: status.HTTP_404_NOT_FOUND,
    ProductoNoEncontrado: status.HTTP_404_NOT_FOUND,
    PedidoAjeno: status.HTTP_403_FORBIDDEN,
    StockInsuficiente: status.HTTP_400_BAD_REQUEST,
    ProductoNoDisponible: status.HTTP_400_BAD_REQUEST,
    ProductoRepetido: status.HTTP_400_BAD_REQUEST,
    TransicionInvalida: status.HTTP_400_BAD_REQUEST,
}
_ERRORES_DOMINIO = tuple(_STATUS_POR_ERROR)


def _http_error(exc: Exception) -> HTTPException:
    return HTTPException(_STATUS_POR_ERROR[type(exc)], detail=str(exc))


def get_pedido_service() -> PedidoService:
    return PedidoService(PedidoUnitOfWork())


@router.post(
    "",
    response_model=PedidoRead,
    status_code=status.HTTP_201_CREATED,
    responses={
        404: {"description": "Producto inexistente o inactivo"},
        400: {"description": "Stock insuficiente, producto no disponible o repetido"},
    },
)
def crear_pedido(
    data: PedidoCreate,
    usuario: Usuario = Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.crear(data, usuario.id)
    except _ERRORES_DOMINIO as exc:
        raise _http_error(exc)


@router.get("", response_model=PedidosPaginados)
def listar_pedidos(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    estado: Optional[EstadoPedido] = None,
    usuario: Usuario = Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    return service.listar(usuario.id, usuario.role == "admin", skip, limit, estado)


# IMPORTANTE: /resumen se declara ANTES de /{pedido_id}.
@router.get("/resumen", response_model=ResumenPedidos)
def resumen_pedidos(
    _admin: Usuario = AdminDep,
    service: PedidoService = Depends(get_pedido_service),
):
    return service.resumen()


@router.get(
    "/{pedido_id}",
    response_model=PedidoRead,
    responses={
        404: {"description": "Pedido no encontrado"},
        403: {"description": "El pedido es de otro usuario"},
    },
)
def obtener_pedido(
    pedido_id: int,
    usuario: Usuario = Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.obtener(pedido_id, usuario.id, usuario.role == "admin")
    except _ERRORES_DOMINIO as exc:
        raise _http_error(exc)


@router.patch(
    "/{pedido_id}/estado",
    response_model=PedidoRead,
    responses={
        404: {"description": "Pedido no encontrado"},
        400: {"description": "Transición inválida"},
    },
)
def cambiar_estado_pedido(
    pedido_id: int,
    data: CambioEstado,
    _admin: Usuario = AdminDep,
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.cambiar_estado(pedido_id, data.estado)
    except _ERRORES_DOMINIO as exc:
        raise _http_error(exc)


@router.patch(
    "/{pedido_id}/cancelar",
    response_model=PedidoRead,
    responses={
        404: {"description": "Pedido no encontrado"},
        403: {"description": "Pedido ajeno"},
        400: {"description": "El pedido no está en PENDIENTE"},
    },
)
def cancelar_pedido(
    pedido_id: int,
    usuario: Usuario = Depends(get_current_active_user),
    service: PedidoService = Depends(get_pedido_service),
):
    try:
        return service.cancelar(pedido_id, usuario.id)
    except _ERRORES_DOMINIO as exc:
        raise _http_error(exc)
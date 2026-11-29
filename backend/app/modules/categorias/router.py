from fastapi import APIRouter, Depends, HTTPException, status

from ...core.deps import require_role
from ..usuarios.models import Usuario
from .schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from .service import CategoriaNoEncontrada, CategoriaService, NombreDuplicado
from .unit_of_work import CategoriaUnitOfWork

router = APIRouter(prefix="/categorias", tags=["Categorías"])

AdminDep = Depends(require_role(["admin"]))


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork())


@router.get("", response_model=list[CategoriaRead])
def listar_categorias(service: CategoriaService = Depends(get_categoria_service)):
    return service.listar()


@router.get(
    "/{categoria_id}",
    response_model=CategoriaRead,
    responses={404: {"description": "Categoría no encontrada"}},
)
def obtener_categoria(
    categoria_id: int, service: CategoriaService = Depends(get_categoria_service)
):
    try:
        return service.obtener(categoria_id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post(
    "",
    response_model=CategoriaRead,
    status_code=status.HTTP_201_CREATED,
    responses={409: {"description": "Nombre duplicado"}},
)
def crear_categoria(
    data: CategoriaCreate,
    _admin: Usuario = AdminDep,
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        return service.crear(data)
    except NombreDuplicado as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc))


@router.put(
    "/{categoria_id}",
    response_model=CategoriaRead,
    responses={
        404: {"description": "Categoría no encontrada"},
        409: {"description": "Nombre duplicado"},
    },
)
def actualizar_categoria(
    categoria_id: int,
    data: CategoriaUpdate,
    _admin: Usuario = AdminDep,
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        return service.actualizar(categoria_id, data)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
    except NombreDuplicado as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc))


@router.delete(
    "/{categoria_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={404: {"description": "Categoría no encontrada"}},
)
def eliminar_categoria(
    categoria_id: int,
    _admin: Usuario = AdminDep,
    service: CategoriaService = Depends(get_categoria_service),
):
    try:
        service.eliminar(categoria_id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
from typing import Annotated, Callable, Optional

from fastapi import Cookie, Depends, HTTPException, status
from sqlmodel import Session, select

from ..modules.usuarios.models import Usuario
from .database import get_session
from .security import decode_access_token


def get_current_user(
    access_token: Annotated[Optional[str], Cookie()] = None,
    session: Session = Depends(get_session),
) -> Usuario:
    """Lee el JWT de la cookie HttpOnly, valida firma y expiración y carga el usuario."""
    credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No autenticado",
    )
    if access_token is None:
        raise credentials_error

    username = decode_access_token(access_token)
    if username is None:
        raise credentials_error

    usuario = session.exec(
        select(Usuario).where(Usuario.username == username)
    ).first()
    if usuario is None:
        raise credentials_error
    return usuario


def get_current_active_user(
    usuario: Usuario = Depends(get_current_user),
) -> Usuario:
    """Rechaza a los usuarios dados de baja (disabled = True)."""
    if usuario.disabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cuenta de usuario desactivada",
        )
    return usuario


def require_role(roles: list[str]) -> Callable[..., Usuario]:
    """Fábrica de dependencias: permite el acceso solo a los roles indicados."""

    def checker(usuario: Usuario = Depends(get_current_active_user)) -> Usuario:
        if usuario.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tenés permisos para realizar esta acción",
            )
        return usuario

    return checker
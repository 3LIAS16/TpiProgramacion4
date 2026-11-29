from datetime import datetime
from typing import Optional, Sequence

from sqlalchemy.orm import selectinload
from sqlmodel import Session, func, select

from ...core.base_repository import BaseRepository
from .models import Pedido


class PedidoRepository(BaseRepository[Pedido]):
    def __init__(self, session: Session) -> None:
        super().__init__(session, Pedido)

    def list_by_usuario(
        self,
        usuario_id: int,
        skip: int = 0,
        limit: int = 20,
        estado: Optional[str] = None,
    ) -> tuple[Sequence[Pedido], int]:
        """Pedidos de un usuario, paginados. Devuelve (items, total)."""
        return self._listar(skip, limit, estado, usuario_id)

    def list_todos(
        self,
        skip: int = 0,
        limit: int = 20,
        estado: Optional[str] = None,
    ) -> tuple[Sequence[Pedido], int]:
        """Todos los pedidos (vista admin), paginados. Devuelve (items, total)."""
        return self._listar(skip, limit, estado, None)

    def count_by_estado(self) -> dict[str, int]:
        """Cantidad de pedidos por estado. Solo incluye los estados que existen."""
        filas = self.session.exec(
            select(Pedido.estado, func.count()).group_by(Pedido.estado)
        ).all()
        return {estado: cantidad for estado, cantidad in filas}

    def count_desde(self, desde: datetime) -> int:
        """Pedidos creados desde la fecha indicada (inclusive)."""
        return self.session.exec(
            select(func.count()).select_from(Pedido).where(Pedido.created_at >= desde)
        ).one()

    def sum_total_por_estado(self, estado: str) -> float:
        """Suma de `total` de los pedidos en ese estado (0.0 si no hay)."""
        suma = self.session.exec(
            select(func.coalesce(func.sum(Pedido.total), 0.0)).where(
                Pedido.estado == estado
            )
        ).one()
        return float(suma)

    def _listar(
        self,
        skip: int,
        limit: int,
        estado: Optional[str],
        usuario_id: Optional[int],
    ) -> tuple[Sequence[Pedido], int]:
        condiciones = []
        if usuario_id is not None:
            condiciones.append(Pedido.usuario_id == usuario_id)
        if estado is not None:
            condiciones.append(Pedido.estado == estado)

        total = self.session.exec(
            select(func.count()).select_from(Pedido).where(*condiciones)
        ).one()
        items = self.session.exec(
            select(Pedido)
            .where(*condiciones)
            .options(selectinload(Pedido.items))
            .order_by(Pedido.created_at.desc(), Pedido.id.desc())
            .offset(skip)
            .limit(limit)
        ).all()
        return items, total
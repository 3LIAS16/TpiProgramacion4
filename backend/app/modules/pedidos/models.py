from datetime import datetime, timezone
from typing import TYPE_CHECKING, Optional

from sqlmodel import Field, Relationship, SQLModel

if TYPE_CHECKING:
    from ..usuarios.models import Usuario
    from ..productos.models import Producto
    


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


class Pedido(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    usuario_id: int = Field(foreign_key="usuario.id")
    estado: str = Field(default="PENDIENTE")
    forma_pago: str  # "EFECTIVO" | "TRANSFERENCIA"
    direccion_entrega: str
    notas: Optional[str] = Field(default=None)
    total: float = Field(default=0.0)
    created_at: datetime = Field(default_factory=now_utc)
    updated_at: datetime = Field(
        default_factory=now_utc, sa_column_kwargs={"onupdate": now_utc}
    )

    usuario: Optional["Usuario"] = Relationship(back_populates="pedidos")

    items: list["DetallePedido"] = Relationship(back_populates="pedido")
    

class DetallePedido(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    pedido_id: int = Field(foreign_key="pedido.id")
    producto_id: int = Field(foreign_key="producto.id")
    cantidad: int
    nombre_producto: str
    precio_unitario: float
    subtotal: float

    pedido: Optional[Pedido] = Relationship(back_populates="items")
    producto: Optional["Producto"] = Relationship(back_populates="detalles")
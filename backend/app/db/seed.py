
from typing import Self
from urllib.parse import quote_plus

from sqlmodel import select

from ..modules.categorias import models as _categorias_models  # noqa: F401
from ..modules.pedidos import models as _pedidos_models  # noqa: F401
from ..modules.productos import models as _productos_models  # noqa: F401
from ..modules.usuarios import models as _usuarios_models  # noqa: F401

from ..core.database import create_all_tables
from ..core.security import hash_password
from ..core.unit_of_work import UnitOfWork
from ..modules.categorias.models import Categoria
from ..modules.categorias.repository import CategoriaRepository
from ..modules.productos.models import Producto
from ..modules.productos.repository import ProductoRepository
from ..modules.usuarios.models import Usuario
from ..modules.usuarios.repository import UsuarioRepository

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "Admin1234!"
ADMIN_EMAIL = "admin@foodstore.com"

CATEGORIAS: list[tuple[str, str]] = [
    ("Pizzas", "Pizzas al horno de piedra"),
    ("Hamburguesas", "Hamburguesas caseras con papas"),
    ("Bebidas", "Gaseosas, aguas y cervezas"),
    ("Postres", "Dulces para cerrar la comida"),
]

# (categoría, nombre, descripción, precio, stock)
PRODUCTOS: list[tuple[str, str, str, float, int]] = [
    ("Pizzas", "Muzzarella", "Salsa de tomate y muzzarella", 8500, 30),
    ("Pizzas", "Napolitana", "Muzzarella, tomate en rodajas y ajo", 9800, 25),
    ("Pizzas", "Fugazzeta", "Cebolla y muzzarella", 9200, 20),
    ("Hamburguesas", "Hamburguesa clásica", "Carne, lechuga, tomate y queso", 7500, 40),
    ("Hamburguesas", "Hamburguesa doble cheddar", "Doble carne y cheddar", 9500, 35),
    ("Hamburguesas", "Hamburguesa veggie", "Medallón de lentejas y vegetales", 8000, 25),
    ("Bebidas", "Coca-Cola 500ml", "Gaseosa cola", 2500, 60),
    ("Bebidas", "Agua mineral 500ml", "Sin gas", 1800, 60),
    ("Bebidas", "Cerveza artesanal", "Rubia, 473ml", 4200, 40),
    ("Postres", "Flan con dulce de leche", "Flan casero con crema", 3500, 20),
]


class SeedUnitOfWork(UnitOfWork):
    usuarios: UsuarioRepository
    categorias: CategoriaRepository
    productos: ProductoRepository

    def __enter__(self) -> Self:
        super().__enter__()
        self.usuarios = UsuarioRepository(self.session)
        self.categorias = CategoriaRepository(self.session)
        self.productos = ProductoRepository(self.session)
        return self


def _imagen(nombre: str) -> str:
    return f"https://placehold.co/400x300?text={quote_plus(nombre)}"


def run() -> None:
    create_all_tables()  # por si el seed se corre antes que uvicorn

    with SeedUnitOfWork() as uow:
        # --- Admin ---
        if uow.usuarios.get_by_username(ADMIN_USERNAME) is None:
            uow.usuarios.add(
                Usuario(
                    username=ADMIN_USERNAME,
                    full_name="Administrador",
                    email=ADMIN_EMAIL,
                    hashed_password=hash_password(ADMIN_PASSWORD),
                    role="admin",
                )
            )
            print(f"[seed] Usuario creado: {ADMIN_USERNAME}")
        else:
            print(f"[seed] Usuario ya existe: {ADMIN_USERNAME}")

        # --- Categorías ---
        categorias: dict[str, Categoria] = {}
        for nombre, descripcion in CATEGORIAS:
            categoria = uow.categorias.get_by_nombre(nombre)
            if categoria is None:
                categoria = uow.categorias.add(
                    Categoria(nombre=nombre, descripcion=descripcion)
                )
                print(f"[seed] Categoría creada: {nombre}")
            categorias[nombre] = categoria

        # --- Productos ---
        for cat_nombre, nombre, descripcion, precio, stock in PRODUCTOS:
            existe = uow.session.exec(
                select(Producto).where(Producto.nombre == nombre)
            ).first()
            if existe is not None:
                continue
            uow.productos.add(
                Producto(
                    categoria_id=categorias[cat_nombre].id,
                    nombre=nombre,
                    descripcion=descripcion,
                    precio_base=precio,
                    imagen_url=_imagen(nombre),
                    stock=stock,
                )
            )
            print(f"[seed] Producto creado: {nombre}")

    print("[seed] Listo.")


if __name__ == "__main__":
    run()
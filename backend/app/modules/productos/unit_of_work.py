from typing import Self

from ...core.unit_of_work import UnitOfWork
from ..categorias.repository import CategoriaRepository
from .repository import ProductoRepository


class ProductoUnitOfWork(UnitOfWork):
    productos: ProductoRepository
    categorias: CategoriaRepository

    def __enter__(self) -> Self:
        super().__enter__()
        self.productos = ProductoRepository(self.session)
        self.categorias = CategoriaRepository(self.session)
        return self
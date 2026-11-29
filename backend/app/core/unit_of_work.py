from typing import Self

from sqlmodel import Session

from .database import session_factory


class UnitOfWork:
    """
    Gestiona la transacción de base de datos.

    - __enter__: abre la sesión.
    - __exit__: commit si no hubo excepción, rollback si la hubo, y siempre close.

    Es el único lugar donde se llama a commit() y rollback().
    Los repositorios solo usan flush().
    """

    session: Session

    def __enter__(self) -> Self:
        self.session = session_factory()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> None:
        try:
            if exc_type is None:
                self.session.commit()
            else:
                self.session.rollback()
        finally:
            self.session.close()
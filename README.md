# Food Store

Trabajo Práctico Integrador de **Programación 4** (Tecnicatura Universitaria en Programación a Distancia, UTN).
Aplicación web de pedidos de comida: backend **FastAPI + SQLModel + PostgreSQL** y frontend **React + TypeScript**.

- **Repositorio:** https://github.com/3LIAS16/TpiProgramacion4
- **Video de demostración:** https://drive.google.com/file/d/1pBVHEhO8qV9w4AI1SHWrKW3obEJ4Ay5O/view?usp=sharing`

## Requisitos

| Herramienta | Versión |
|---|---|
| Python | 3.11 a 3.13 (SQLModel 0.0.22 no funciona con 3.14) |
| PostgreSQL | 15 o superior |
| Node.js | 20.19 o superior |
| pnpm | 9 o superior |

## Estructura

```
.
├── README.md
├── backend/      API REST (FastAPI + SQLModel)
│   ├── app/
│   │   ├── main.py
│   │   ├── core/        config, database, security, deps, unit_of_work, base_repository
│   │   ├── modules/     auth, usuarios, categorias, productos, pedidos
│   │   └── db/seed.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/     Cliente React + TypeScript (Vite)
    └── .env.example
```

El backend sigue una arquitectura en capas por dominio: **Router → Service → Unit of Work → Repository → Model**.
El `commit` / `rollback` ocurre únicamente en el `__exit__` del Unit of Work.

## Backend

### 1. Crear la base de datos

```sql
CREATE DATABASE foodstore_db;
```

### 2. Instalar y configurar (Windows, PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

En Linux / macOS:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Editar `backend/.env` con la conexión real (ver [Variables de entorno](#variables-de-entorno)).

### 3. Cargar datos iniciales

Desde `backend/`:

```bash
python -m app.db.seed
```

Es **idempotente**: crea las tablas si no existen, el usuario administrador, 4 categorías y 10 productos con stock. Se puede ejecutar varias veces sin duplicar datos.

### 4. Ejecutar

Desde `backend/`:

```bash
uvicorn app.main:app --reload
```

- API: <http://localhost:8000/api/v1>
- Swagger UI: <http://localhost:8000/docs>
- ReDoc: <http://localhost:8000/redoc>
- Health check: <http://localhost:8000/api/v1/health>

### Usuario administrador (seed)

| Campo | Valor |
|---|---|
| username | `admin` |
| password | `Admin1234!` |
| rol | `admin` |

Los usuarios que se registran desde `/auth/register` siempre tienen rol `user`.

### Variables de entorno

Archivo `backend/.env` (plantilla en `backend/.env.example`):

| Variable | Descripción | Ejemplo |
|---|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL (driver psycopg2) | `postgresql://user:pass@localhost:5432/foodstore_db` |
| `SECRET_KEY` | Firma del JWT, mínimo 32 caracteres | `cambiar-esta-clave-de-al-menos-32-caracteres` |
| `ALGORITHM` | Algoritmo del JWT | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Expiración del token y de la cookie | `30` |
| `FRONTEND_ORIGIN` | Origen permitido por CORS | `http://localhost:5173` |

### Reiniciar la base en desarrollo

Si cambia el modelo, `create_all` no modifica tablas existentes. Para regenerarlas:

```sql
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
```

Después volver a ejecutar `python -m app.db.seed`.

## Frontend

Desde la raíz del proyecto:

```bash
cd frontend
copy .env.example .env      # Linux/macOS: cp .env.example .env
pnpm install
pnpm build                  # verifica los tipos
pnpm dev
```

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:8000/api/v1` |

La aplicación queda en <http://localhost:5173>. El backend debe estar corriendo.

## API

Todos los endpoints viven bajo `/api/v1`. La sesión viaja en una cookie HttpOnly `access_token` (el cuerpo del login no incluye el token).

| Recurso | Endpoints | Acceso |
|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/token`, `POST /auth/logout`, `GET /auth/me` | Público / sesión |
| Usuarios | `GET /admin/usuarios`, `POST /admin/usuarios/{id}/activar`, `POST /admin/usuarios/{id}/desactivar` | admin |
| Categorías | `GET /categorias`, `GET /categorias/{id}` | Público |
| | `POST`, `PUT /{id}`, `DELETE /{id}` | admin |
| Productos | `GET /productos` (`skip`, `limit`, `search`, `categoria_id`, `disponible`), `GET /productos/{id}` | Público |
| | `POST`, `PUT /{id}`, `PATCH /{id}/stock`, `DELETE /{id}` | admin |
| Pedidos | `POST /pedidos`, `GET /pedidos` (`skip`, `limit`, `estado`) | Sesión |
| | `GET /pedidos/{id}` | Dueño o admin |
| | `PATCH /pedidos/{id}/cancelar` | Dueño |
| | `GET /pedidos/resumen`, `PATCH /pedidos/{id}/estado` | admin |

### Reglas de negocio principales

- **Crear pedido (RN-01):** al menos un ítem, sin productos repetidos; cada producto debe estar activo, disponible y con stock suficiente. El stock se descuenta y las líneas copian nombre y precio del producto, todo en una única transacción.
- **Estados (RN-02):** `PENDIENTE → EN_PREPARACION | CANCELADO`, `EN_PREPARACION → ENTREGADO | CANCELADO`. `ENTREGADO` y `CANCELADO` son terminales.
- **Cancelar (RN-03):** restituye el stock de cada línea en la misma transacción.
- **Permisos (RN-04):** el cliente solo ve y cancela sus pedidos y solo desde `PENDIENTE`; el admin ve todos y gestiona los estados.
- **Inmutabilidad (RN-05):** no hay endpoints de edición ni de borrado de pedidos.
- **Validación (RN-06):** `forma_pago` es `EFECTIVO` o `TRANSFERENCIA`; `direccion_entrega` tiene entre 5 y 200 caracteres.
- **Baja lógica:** categorías y productos usan `activo`, usuarios usan `disabled`. La baja de una categoría no libera su nombre ni oculta sus productos.

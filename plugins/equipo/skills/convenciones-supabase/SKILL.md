---
name: convenciones-supabase
description: Convenciones de base de datos del equipo para Supabase. Úsala siempre que vayas a crear o modificar tablas, columnas, políticas RLS o migraciones (archivos en supabase/migrations/), y antes de aplicar cualquier cambio de esquema con la CLI o el MCP de Supabase.
---

# Convenciones de base de datos (Supabase)

Estas reglas aplican a todo cambio en el esquema de la base de datos del proyecto. No son sugerencias: un cambio que no las cumple no está terminado.

## 1. Todo cambio de esquema es una migración versionada

- Cada cambio va en un archivo nuevo dentro de `supabase/migrations/`.
- Nombre del archivo: `AAAAMMDDHHMMSS_descripcion_en_snake_case.sql`
  - Ejemplo: `20261202153000_crear_tabla_gastos.sql`
  - La marca de tiempo es la fecha y hora de creación de la migración, en UTC.
- **Nunca** se cambia el esquema desde el panel de Supabase (Table Editor, SQL Editor). Si el cambio no está en una migración, no existe para el equipo.
- No se edita una migración que ya se aplicó: se crea una nueva que corrige la anterior.

## 2. RLS activo desde la migración que crea la tabla

- Toda tabla del esquema `public` activa RLS **en la misma migración** que la crea.
- Cada operación lleva su política explícita: `select`, `insert`, `update` y `delete`. Una política por operación, nunca `for all`.
- Sin política, no hay acceso. Si una operación no debe permitirse, no se le crea política (y se deja un comentario en la migración que lo explique).
- `update` lleva `using` (qué filas puede tocar) **y** `with check` (cómo pueden quedar).

## 3. Nombres y columnas base

- Tablas y columnas en **español** y **snake_case**. Tablas en **plural** (`gastos`, `categorias_gasto`).
- Clave primaria: `id uuid primary key default gen_random_uuid()`.
- Toda tabla tiene `creado_en` y `actualizado_en`, de tipo `timestamptz`, con `default now()` y `not null`.

## 4. Montos en centavos

- Los montos se guardan como `integer` en centavos (USD 12.50 → `1250`).
- **Nunca** `numeric`, `decimal`, `real`, `double precision` ni `money` para montos.
- Si aplica, se agrega un `check` (por ejemplo `monto_centavos > 0`).

## 5. `(select auth.uid())` en las políticas

- En las políticas se escribe `(select auth.uid())`, nunca `auth.uid()` directo.
- **Por qué:** envuelto en `select`, Postgres evalúa la función una sola vez por consulta en lugar de una vez por fila.
- Lo mismo aplica a `auth.jwt()`: `(select auth.jwt())`.

## 6. Advisors de seguridad después de aplicar

- Después de aplicar cada migración se revisan los advisors de seguridad de Supabase (`get_advisors` con tipo `security` en el MCP, o el panel de Advisors).
- Todo lo que reporten se corrige **con otra migración**, no desde el panel.
- La tarea no está terminada mientras queden advertencias de seguridad sin resolver o sin una justificación explícita aprobada por el equipo.

## Plantilla de referencia

```sql
-- supabase/migrations/20261202153000_crear_tabla_gastos.sql

create table public.gastos (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references auth.users (id) on delete cascade,
  descripcion text not null,
  monto_centavos integer not null check (monto_centavos > 0),
  creado_en timestamptz not null default now(),
  actualizado_en timestamptz not null default now()
);

alter table public.gastos enable row level security;

create policy "gastos_select_propios"
  on public.gastos for select
  to authenticated
  using ((select auth.uid()) = usuario_id);

create policy "gastos_insert_propios"
  on public.gastos for insert
  to authenticated
  with check ((select auth.uid()) = usuario_id);

create policy "gastos_update_propios"
  on public.gastos for update
  to authenticated
  using ((select auth.uid()) = usuario_id)
  with check ((select auth.uid()) = usuario_id);

create policy "gastos_delete_propios"
  on public.gastos for delete
  to authenticated
  using ((select auth.uid()) = usuario_id);
```

## Lista de verificación antes de dar por terminado un cambio

- [ ] El cambio está en un archivo nuevo de `supabase/migrations/` con el nombre `AAAAMMDDHHMMSS_descripcion_en_snake_case.sql`.
- [ ] Cada tabla nueva de `public` tiene RLS activo en la misma migración.
- [ ] Hay una política explícita por cada operación permitida (`select`, `insert`, `update`, `delete`).
- [ ] Las políticas usan `(select auth.uid())`.
- [ ] Nombres en español, snake_case y tablas en plural.
- [ ] `id uuid` con `gen_random_uuid()`, y `creado_en` / `actualizado_en` en `timestamptz`.
- [ ] Montos en `integer` (centavos).
- [ ] Se revisaron los advisors de seguridad después de aplicar, y lo reportado se corrigió con otra migración.

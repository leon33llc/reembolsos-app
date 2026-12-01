# Reembolsos

Aplicación donde los empleados registran sus gastos de trabajo y un aprobador los aprueba o los rechaza. Todos los datos son ficticios.

## Stack

- Next.js 16 (App Router, `cacheComponents` activo) + TypeScript + Tailwind CSS 4.
- Validación con **Zod** (ya instalado). No agregues otras librerías sin preguntar.
- Todavía no hay base de datos: todo acceso a datos pasa por `src/lib/repositorio-gastos.ts`.

## Comandos

- `npm run dev` — servidor local en http://localhost:3000
- `npm run build` y `npm run lint` — los dos deben pasar sin errores antes de dar una tarea por terminada.

## Convenciones

- Las mutaciones se hacen con **Server Actions** en un archivo `acciones.ts` junto a la ruta. No crees API routes para formularios propios.
- Los esquemas de Zod van en `src/lib/validaciones/`. El servidor siempre valida; la validación del cliente es solo una ayuda.
- **Montos siempre en centavos** (entero). El usuario escribe `12.50` y se guarda `1250`.
- Fechas en formato ISO `AAAA-MM-DD`.
- Archivos en kebab-case; funciones, variables y componentes con nombres en español.
- Textos de la interfaz en **español latino neutro** (tú, nunca vos).
- Los errores de validación se muestran junto a cada campo, no en una alerta.

## Reglas de negocio

- Todo gasto nuevo se crea en estado `borrador`.
- Monto mayor a 0 y con tope por categoría: transporte USD 200, alimentación USD 100, hospedaje USD 500, materiales USD 300, otros USD 150.
- La fecha no puede ser futura ni tener más de 60 días de antigüedad.
- La descripción tiene entre 10 y 200 caracteres.

## Prohibiciones

- Nunca leas ni modifiques archivos `.env*`.
- No modifiques `src/lib/datos-ejemplo.ts` salvo que se pida.

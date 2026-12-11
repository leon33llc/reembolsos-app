# Reembolsos

Aplicación donde los empleados registran sus gastos de trabajo y un aprobador los aprueba o los rechaza. Todos los datos son ficticios.

## Stack

- Next.js 16 (App Router, `cacheComponents` activo) + TypeScript + Tailwind CSS 4.
- Validación con **Zod** (ya instalado). No agregues otras librerías sin preguntar.
- Autenticación con **Supabase Auth** mediante `@supabase/ssr` (registro, inicio y cierre de sesión con correo y contraseña).
- Pruebas unitarias con **Vitest** (sin base de datos ni navegador).
- Datos en Supabase: tablas `perfiles`, `gastos` y `comentarios_gasto` (migraciones en `supabase/migrations/`). Todo acceso a los gastos pasa por `src/lib/repositorio-gastos.ts`, que recibe el cliente de Supabase de la solicitud.

## Autenticación

- Clientes de Supabase en `src/lib/supabase/`: `servidor.ts` (Server Components y Server Actions) y `proxy.ts` (refresco de sesión). No hay cliente de navegador porque todo pasa por Server Actions.
- `src/proxy.ts` refresca la sesión en cada solicitud. `/gastos`, `/aprobaciones` y sus subrutas requieren sesión: sin sesión redirigen a `/iniciar-sesion`. Con sesión, `/iniciar-sesion` y `/registro` redirigen a `/gastos`.
- Para saber quién es el usuario, usa `obtenerUsuarioActual()` de `src/lib/supabase/usuario-actual.ts` (usa `getClaims()`). Nunca confíes en `getSession()` en el servidor.
- Cada Server Action que escribe datos vuelve a comprobar la sesión; el proxy es solo una revisión optimista.
- El nombre del usuario está en `user_metadata.nombre`. Sirve para mostrarlo, nunca para decidir permisos.
- Lo que lee la sesión (cookies) va dentro de `<Suspense>`, por `cacheComponents`.

## Roles y flujo

- El rol (`empleado` o `aprobador`) está en `perfiles.rol` y se lee con `obtenerRol()`. Los roles se asignan fuera de la aplicación.
- El empleado crea gastos en borrador y los envía desde "Mis gastos". El aprobador los aprueba o los rechaza con un motivo en `/aprobaciones`; el motivo se guarda en `comentarios_gasto` y el empleado lo ve en su listado.
- Las transiciones de estado y quién puede hacerlas están en `src/lib/flujo-gastos.ts`.

## GitHub

- El backlog son los issues del repositorio del remoto `origin`. Una feature escrita en lenguaje normal se desglosa en issues hijos con criterios de aceptación: esos criterios son la especificación de las pruebas.
- El servidor MCP `github` de `.mcp.json` es de **solo lectura** (issues y pull requests). Solo el subagente `pm` escribe issues, con su propio servidor.
- El token de GitHub va en la variable de entorno `GITHUB_PAT`, nunca en un archivo.
- `/entregar-feature <número>` lleva una feature de punta a punta con los subagentes, con una pausa humana entre etapas.
- Nunca se integra un PR, se hace push a `main` ni se aprueba un PR sin que lo pida una persona.

## Comandos

- `npm run dev` — servidor local en http://localhost:3000
- `npm test` — corre las pruebas una vez; `npm run test:watch` las deja observando cambios.
- `npm run build`, `npm run lint` y `npm test` deben pasar sin errores antes de dar una tarea por terminada.

## Convenciones

- Las mutaciones se hacen con **Server Actions** en un archivo `acciones.ts` junto a la ruta. No crees API routes para formularios propios.
- Los esquemas de Zod van en `src/lib/validaciones/`. El servidor siempre valida; la validación del cliente es solo una ayuda.
- **Montos siempre en centavos** (entero). El usuario escribe `12.50` y se guarda `1250`.
- Fechas en formato ISO `AAAA-MM-DD`.
- Las pruebas van junto al módulo que prueban, con el mismo nombre y la extensión `.test.ts` (`fechas.ts` → `fechas.test.ts`).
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

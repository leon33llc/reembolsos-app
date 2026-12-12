# equipo-claude

Repositorio común del equipo, armado en la capacitación de Claude Code. Es un **marketplace de plugins** con un solo plugin, `equipo`, que empaqueta los agentes, las skills y los hooks que se construyeron en las seis sesiones sobre la aplicación de práctica (reembolsos de gastos, con Next.js + Supabase). La idea es llevarlos a cualquier proyecto con `/plugin`, en lugar de copiar archivos a mano.

Versión actual del plugin: **1.0.0**.

## Contenido

- [Qué trae](#qué-trae)
- [Cómo se instala](#cómo-se-instala)
- [Cómo se llaman los agentes y las skills](#cómo-se-llaman-los-agentes-y-las-skills)
- [Requisitos de cada agente](#requisitos-de-cada-agente)
- [Orden recomendado para adoptarlo](#orden-recomendado-para-adoptarlo)
- [Qué hay que adaptar a cada proyecto](#qué-hay-que-adaptar-a-cada-proyecto)
- [Plantillas](#plantillas)
- [Lo que un plugin no puede traer](#lo-que-un-plugin-no-puede-traer)
- [Cómo se protegen las pruebas del implementador](#cómo-se-protegen-las-pruebas-del-implementador)
- [Estructura del repositorio](#estructura-del-repositorio)

## Qué trae

| Tipo | Nombre | Para qué sirve |
|---|---|---|
| Agente | `equipo:auditor` | Revisa la calidad del código (lógica de negocio, errores, convenciones, código muerto, tipos e interfaz). Solo lectura. |
| Agente | `equipo:seguridad` | Revisa la seguridad (RLS, claves, validación en el servidor, autorización, XSS e inyección, `npm audit`). Solo lectura. |
| Agente | `equipo:qa` | Prueba la aplicación en ejecución, como un usuario, con Playwright y en tres tamaños de pantalla. |
| Agente | `equipo:pruebas` | Escribe pruebas unitarias a partir de una especificación, antes de la implementación (TDD). |
| Agente | `equipo:implementador` | Escribe el código hasta que pasen las pruebas. Nunca modifica pruebas. |
| Agente | `equipo:base-de-datos` | Diseña y aplica migraciones de Supabase con RLS, siguiendo `convenciones-supabase`. |
| Skill | `/equipo:convenciones-supabase` | Convenciones de base de datos del equipo. Claude la carga sola cuando toca el esquema. |
| Skill | `/equipo:entregar-feature <issue>` | Lleva una feature de GitHub de punta a punta con los subagentes, con una pausa humana entre etapas. Solo se invoca a mano. |
| Hook | `bloquear-comandos-peligrosos` | Antes de cada comando de Bash, bloquea `rm -rf`, `git push --force`, `git reset --hard`, `supabase db reset` y `DROP TABLE/SCHEMA/DATABASE`. |
| Hook | `proteger-pruebas` | Le impide al implementador crear o modificar archivos `*.test.*`. Al resto no le afecta. |
| MCP | `github` | Servidor de GitHub de **solo lectura** (issues y pull requests). Usa la variable de entorno `GITHUB_PAT`. |

Además, la carpeta `plantillas/` trae lo que se copia a mano a cada proyecto (ver [Plantillas](#plantillas)).

## Cómo se instala

Este contenido se publica en la rama `equipo-claude` del repositorio de práctica. Para tenerlo en tu computadora, usa una de estas dos opciones:

- Descarga el ZIP en https://github.com/leon33llc/reembolsos-app/archive/refs/heads/equipo-claude.zip y descomprímelo.
- O clona solo esa rama: `git clone --branch equipo-claude --single-branch https://github.com/leon33llc/reembolsos-app.git equipo-claude`

Después, dentro de Claude Code, agrega el marketplace con la ruta de esa carpeta (la que contiene `.claude-plugin/`) e instala el plugin:

```
/plugin marketplace add D:\ruta\a\equipo-claude
/plugin install equipo@equipo-claude
```

Con `/reload-plugins` se cargan sin reiniciar. Para ver qué agentes quedaron disponibles, pídeselo a Claude ("lista los subagentes disponibles") o escribe `@` en el chat: el asistente `/agents` ya no existe en las versiones recientes de Claude Code.

Si algún día este marketplace vive en su propio repositorio de GitHub, se agrega con `dueño/repositorio` en lugar de la ruta local:

```
/plugin marketplace add dueño/equipo-claude
```

Desde la terminal, para activarlo solo en el proyecto actual:

```
claude plugin install equipo@equipo-claude --scope project
```

Con `--scope project` el plugin queda declarado en el `.claude/settings.json` del proyecto, que se sube al repositorio. Eso lo activa para el equipo, pero no lo descarga en sus máquinas: cada persona agrega el marketplace y corre ese mismo comando una vez por cada clon. Para eso conviene que el marketplace esté en GitHub (`dueño/equipo-claude`) y no en una ruta local, que solo existe en tu máquina.

Sin `--scope`, el plugin se instala para tu usuario y queda activo en todos tus proyectos. Para un equipo conviene `--scope project`: cada proyecto decide si lo usa.

Para revisar que el plugin está bien armado antes de publicarlo:

```
claude plugin validate plugins/equipo --strict
claude plugin validate .claude-plugin/marketplace.json
```

Para publicar una versión nueva, sube el campo `version` en `plugins/equipo/.claude-plugin/plugin.json` y en `.claude-plugin/marketplace.json`. Cada persona la recibe con `/plugin marketplace update equipo-claude`.

## Cómo se llaman los agentes y las skills

Todo lo que viene de un plugin lleva el nombre del plugin como prefijo:

- El agente `agents/auditor.md` se llama **`equipo:auditor`**. Se le pide a Claude por su nombre ("usa el subagente equipo:auditor sobre los cambios") o se menciona con `@agent-equipo:auditor`.
- La skill `skills/entregar-feature/` se invoca con **`/equipo:entregar-feature 12`**.
- El servidor MCP `github` del plugin se registra como `plugin:equipo:github`, y sus herramientas como `mcp__plugin_equipo_github__<herramienta>`. No choca con un servidor `github` que el proyecto tenga en su propio `.mcp.json`.

Los agentes que se copian al proyecto desde `plantillas/` (como el `pm`) **no** llevan prefijo: se llaman igual que en su archivo.

## Requisitos de cada agente

| Agente | Necesita en el proyecto |
|---|---|
| `equipo:base-de-datos` | Un servidor MCP de Supabase llamado `supabase` en el `.mcp.json` del proyecto (sus herramientas son `mcp__supabase__*`). |
| `equipo:qa` | Un servidor MCP de Playwright llamado `playwright`. Al invocarlo hay que darle la dirección de la aplicación y un usuario de prueba. |
| `equipo:seguridad` | `npm` en el proyecto, para `npm audit`. |
| `equipo:pruebas` e `equipo:implementador` | Un comando `npm test` que corra las pruebas, y `npm run lint`. |
| `pm` (plantilla) | La variable de entorno `GITHUB_PAT`, con permiso de escritura en issues del repositorio. |
| MCP `github` del plugin | La variable de entorno `GITHUB_PAT`. Basta con permiso de lectura. |

El token de GitHub va siempre en la variable de entorno `GITHUB_PAT`, nunca en un archivo.

## Orden recomendado para adoptarlo

No se adopta todo de golpe. Cada paso se usa un tiempo en el proyecto real antes de agregar el siguiente:

1. **`CLAUDE.md`.** Copia `plantillas/CLAUDE.md` a la raíz del proyecto y complétalo. Todos los agentes leen este archivo: sin él, miden el código contra nada.
2. **Permisos.** Copia `plantillas/settings.json` a `.claude/settings.json` y ajusta los comandos a los del proyecto.
3. **Auditor.** Instala el plugin y empieza solo con `equipo:auditor` sobre cambios chicos. Es de solo lectura: el riesgo es nulo y enseña qué tan bien está escrito el `CLAUDE.md`.
4. **TDD.** `equipo:pruebas` y luego `equipo:implementador`, con el hook que protege las pruebas.
5. **Lo demás.** `equipo:seguridad`, `equipo:qa`, `equipo:base-de-datos`, el `pm`, la revisión en CI y, al final, `/equipo:entregar-feature`, que encadena todo.

Los hooks del plugin se activan apenas se instala: `bloquear-comandos-peligrosos` actúa desde el primer día en todos los comandos de Bash, también en la conversación principal.

## Qué hay que adaptar a cada proyecto

Los agentes se escribieron para la aplicación de práctica y **traen criterios de Next.js + Supabase y reglas de la aplicación de reembolsos dentro de su prompt**. En otro proyecto funcionan, pero miden contra reglas que no son las tuyas. Antes de usarlos en serio, revisa:

- **`equipo:auditor`**: el criterio 1 trae las reglas de negocio de los reembolsos (estado `borrador`, topes por categoría en USD, fechas con 60 días de antigüedad, descripción de 10 a 200 caracteres). "Antes de empezar" nombra archivos concretos (`src/lib/flujo-gastos.ts`, `fechas.ts`, `formato.ts`, `repositorio-gastos.ts`, `tipos.ts`) y excluye `src/lib/datos-ejemplo.ts`. Los criterios 3 y 6 asumen montos en centavos, Server Actions en `acciones.ts` y clases de Tailwind.
- **`equipo:qa`**: su descripción dice "aplicación de reembolsos". Trae las rutas `/gastos`, `/gastos/nuevo`, `/iniciar-sesion` y `/registro`, y una tabla de límites con los topes de cada categoría, las fechas y la descripción.
- **`equipo:seguridad`**: asume Supabase (RLS, `service_role`, migraciones en `supabase/migrations/`), Next.js (`NEXT_PUBLIC_`, Server Actions, proxy) y `npm audit`. No trae reglas de negocio.
- **`equipo:pruebas`**: asume Vitest, esquemas de Zod en `src/lib/validaciones/` y montos en centavos. Un nombre de prueba de ejemplo menciona el tope de transporte (USD 200).
- **`equipo:implementador`**: asume montos en centavos, Zod en `src/lib/validaciones/`, Vitest y no tocar `src/lib/datos-ejemplo.ts`.
- **`equipo:base-de-datos`** y **`convenciones-supabase`**: son para Supabase. La plantilla de migración usa la tabla `gastos` como ejemplo.
- **`pm`** (plantilla): su primer párrafo y su sección "Reglas del proyecto que debes conocer" describen la aplicación de reembolsos. Hay que reescribirlos con el producto real.

Hay dos formas de adaptarlos:

- **Mejor: que la regla viva en el `CLAUDE.md` del proyecto**, que los agentes ya leen, y quitar del agente lo que es propio de los reembolsos. Esto se hace en una versión nueva del plugin.
- **Para un proyecto con otro stack o reglas muy distintas:** copia el agente a `.claude/agents/` del proyecto, cámbiale el `name` (por ejemplo `auditor-pagos`) y adáptalo ahí.

## Plantillas

Lo que hay en `plantillas/` no viaja con el plugin: se copia a mano a cada proyecto.

| Archivo | Va en el proyecto en | Notas |
|---|---|---|
| `CLAUDE.md` | `CLAUDE.md` | Modelo con las secciones Stack, Autenticación, Roles y flujo, GitHub, Comandos, Convenciones, Reglas de negocio y Prohibiciones. Completa cada `<completar>`. |
| `settings.json` | `.claude/settings.json` | Permisos `allow` y `deny` de la aplicación de práctica: comandos de npm permitidos y lectura de `.env*` bloqueada. Si ya tienes un `settings.json`, combina las listas en lugar de reemplazarlo. |
| `agents/pm.md` | `.claude/agents/pm.md` | El project manager. Trae su propio servidor MCP con escritura en issues, que dentro de un plugin se ignoraría. Se invoca como `pm`. Hay que reescribir su primer párrafo y su sección "Reglas del proyecto que debes conocer". Es el que se creó y usó en la sesión 6. |
| `hooks/corregir-estilo.mjs` | `.claude/hooks/corregir-estilo.mjs` | Corre `npx eslint --fix` después de cada edición. Depende de que el proyecto use ESLint, por eso no va en el plugin. Se registra como se indica abajo. |
| `workflows/revision-claude.yml` | `.github/workflows/revision-claude.yml` | Revisión automática de cada PR con el auditor y el de seguridad. Ver la nota sobre CI. |
| `convenciones/documentacion.md` | `~/.claude/CLAUDE.md` o el `CLAUDE.md` del proyecto | Convención de documentación: capas, índice, estado, planes locales y del equipo, changelog. Escrita como instrucciones para Claude: se pega tal cual. Ajusta los límites a tu proyecto. |
| `convenciones/cascada-modelos.md` | `~/.claude/CLAUDE.md` | Cómo repartir el trabajo entre la conversación principal y subagentes con opus, sonnet y haiku. Escrita como instrucciones para Claude: se pega tal cual. |

Para registrar `corregir-estilo.mjs`, agrega esto al `.claude/settings.json` del proyecto:

```json
"hooks": {
  "PostToolUse": [
    {
      "matcher": "Edit|Write",
      "hooks": [
        {
          "type": "command",
          "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/corregir-estilo.mjs\"",
          "timeout": 90
        }
      ]
    }
  ]
}
```

No registres `bloquear-comandos-peligrosos` en el `settings.json` si el plugin está instalado: ya lo trae el plugin y correría dos veces.

### La revisión en CI usa los agentes de `.claude/agents`

El workflow se copió sin cambios: su prompt pide los subagentes `auditor` y `seguridad`, sin prefijo, y le indica a Claude que los busque en `.claude/agents/`. En GitHub Actions el plugin no está instalado (la action solo ve lo que está en el repositorio), así que los nombres `equipo:auditor` y `equipo:seguridad` no existirían ahí. Para usar la revisión en CI:

1. Copia `plugins/equipo/agents/auditor.md` y `plugins/equipo/agents/seguridad.md` a `.claude/agents/` del proyecto y súbelos al repositorio.
2. Sigue los requisitos que están al principio del workflow (GitHub App de Claude y el secreto `CLAUDE_CODE_OAUTH_TOKEN` o `ANTHROPIC_API_KEY`).
3. El workflow tiene que ser **idéntico** en la rama por defecto y en la rama del PR; si lo cambias en una rama, cópialo también a la rama por defecto.

Si en tu máquina tienes el plugin instalado y además esas copias en `.claude/agents/`, verás los dos: `auditor` (del proyecto) y `equipo:auditor` (del plugin). Mantenlos iguales, o adapta solo la copia del proyecto.

## Lo que un plugin no puede traer

- **Hooks, servidores MCP y modo de permisos propios de un agente.** Por seguridad, los agentes que vienen de un plugin **ignoran** los campos `hooks`, `mcpServers` y `permissionMode` de su frontmatter (también `initialPrompt`). Por eso:
  - El **`pm`**, que necesita su propio servidor de GitHub con escritura en issues, va como plantilla y se copia a `.claude/agents/` del proyecto.
  - El **implementador** perdió el bloque `hooks` de su frontmatter. Su protección ahora la da el hook `proteger-pruebas` del plugin (ver la sección siguiente), así que **no hace falta copiarlo** al proyecto.
- **Permisos.** Las listas `allow` y `deny` no viajan en un plugin: van en el `.claude/settings.json` de cada proyecto. Usa `plantillas/settings.json` como punto de partida.
- **El `CLAUDE.md`.** Es de cada proyecto: describe su stack, sus convenciones y sus reglas de negocio. El plugin trae una plantilla, no el archivo.

## Cómo se protegen las pruebas del implementador

En la aplicación de práctica, el hook `proteger-pruebas` estaba en el frontmatter del implementador, así que solo corría mientras ese agente trabajaba. En un plugin ese campo se ignora, y un hook del plugin corre en toda la sesión: en la conversación principal y en cualquier subagente.

Para que solo bloquee al implementador, el script lee el campo `agent_type` de la entrada del hook. Según la documentación oficial de hooks, ese campo llega cuando el hook se dispara dentro de un subagente, y para un agente de plugin vale el nombre con prefijo (`equipo:implementador`), no el nombre del frontmatter. El script bloquea solo cuando `agent_type` es `equipo:implementador` o `implementador` (por si alguien copió el agente a `.claude/agents/`). En la conversación principal y en los demás subagentes (incluido `equipo:pruebas`, que sí debe escribir pruebas) no hace nada.

Si la entrada no es un JSON válido, el hook bloquea la herramienta por precaución: un hook roto nunca deja pasar nada.

## Estructura del repositorio

```
equipo-claude/
├── .claude-plugin/
│   └── marketplace.json        ← el marketplace "equipo-claude"
├── plugins/
│   └── equipo/
│       ├── .claude-plugin/
│       │   └── plugin.json     ← nombre "equipo", versión 1.0.0
│       ├── agents/             ← auditor, qa, seguridad, pruebas, implementador, base-de-datos
│       ├── skills/
│       │   ├── convenciones-supabase/SKILL.md
│       │   └── entregar-feature/SKILL.md
│       ├── hooks/
│       │   ├── hooks.json
│       │   ├── bloquear-comandos-peligrosos.mjs
│       │   └── proteger-pruebas.mjs
│       └── .mcp.json           ← servidor github de solo lectura
└── plantillas/                 ← se copian a mano a cada proyecto
    ├── CLAUDE.md
    ├── settings.json
    ├── agents/pm.md
    ├── hooks/corregir-estilo.mjs
    ├── workflows/revision-claude.yml
    └── convenciones/           ← documentacion.md y cascada-modelos.md
```

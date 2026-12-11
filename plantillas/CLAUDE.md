# <completar: nombre del proyecto>

<completar: una o dos oraciones sobre qué hace la aplicación y para quién.>

## Stack

- <completar: framework y versión, por ejemplo Next.js 16 con App Router + TypeScript.>
- <completar: estilos, por ejemplo Tailwind CSS 4.>
- Validación con **<completar: librería, por ejemplo Zod>**. No agregues otras librerías sin preguntar.
- Autenticación con **<completar: proveedor y librería>**.
- Pruebas unitarias con **<completar: por ejemplo Vitest>** (sin base de datos ni navegador).
- Datos en <completar: base de datos>: tablas <completar> (migraciones en `<completar: carpeta>`). <completar: si todo el acceso a datos pasa por un módulo, nómbralo aquí.>

## Autenticación

- <completar: dónde están los clientes de autenticación y cuál se usa en el servidor.>
- <completar: qué rutas requieren sesión y a dónde redirigen sin ella.>
- Para saber quién es el usuario, usa <completar: función segura del servidor>. <completar: qué no se debe usar en el servidor.>
- Cada acción que escribe datos vuelve a comprobar la sesión; <completar: el middleware o proxy> es solo una revisión optimista.

## Roles y flujo

- <completar: dónde está el rol del usuario y cómo se lee.>
- <completar: el flujo principal de la aplicación, en dos o tres líneas.>

## GitHub

- El backlog son los issues del repositorio del remoto `origin`. Una feature escrita en lenguaje normal se desglosa en issues hijos con criterios de aceptación: esos criterios son la especificación de las pruebas.
- El servidor MCP `github` del plugin `equipo` es de **solo lectura** (issues y pull requests). Solo el subagente `pm` escribe issues, con su propio servidor.
- El token de GitHub va en la variable de entorno `GITHUB_PAT`, nunca en un archivo.
- `/equipo:entregar-feature <número>` lleva una feature de punta a punta con los subagentes, con una pausa humana entre etapas.
- Nunca se integra un PR, se hace push a `main` ni se aprueba un PR sin que lo pida una persona.

## Comandos

- `<completar: comando de desarrollo>` — servidor local en <completar: dirección>
- `<completar: comando de pruebas>` — corre las pruebas una vez.
- `<completar: build>`, `<completar: lint>` y `<completar: pruebas>` deben pasar sin errores antes de dar una tarea por terminada.

## Convenciones

- <completar: dónde van las mutaciones, por ejemplo Server Actions en un archivo `acciones.ts` junto a la ruta.>
- <completar: dónde van los esquemas de validación.> El servidor siempre valida; la validación del cliente es solo una ayuda.
- <completar: cómo se guardan los montos, por ejemplo siempre en centavos como entero.>
- Fechas en formato ISO `AAAA-MM-DD`.
- Las pruebas van junto al módulo que prueban, con el mismo nombre y la extensión `<completar: .test.ts>`.
- <completar: convención de nombres de archivos, funciones y variables.>
- Textos de la interfaz en **español latino neutro** (tú, nunca vos).
- <completar: cómo se muestran los errores de validación.>

## Reglas de negocio

<completar: una línea por regla, con valores concretos (topes, límites, estados). Los agentes auditor y qa miden el código contra esta sección.>

- <completar>
- <completar>

## Prohibiciones

- Nunca leas ni modifiques archivos `.env*`.
- <completar: lo que nunca debe hacer un agente en este proyecto.>

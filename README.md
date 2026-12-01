# Reembolsos

Aplicación de práctica de la capacitación avanzada de Claude Code. Los empleados registran sus gastos de trabajo y un aprobador los aprueba o los rechaza.

**Todos los datos son ficticios.** Este repositorio no contiene código ni datos de ninguna empresa.

## Cómo empezar

Requisitos: Node.js 20 o superior y Claude Code instalado.

```bash
git clone -b sesion-1 https://github.com/leon33llc/reembolsos-app.git
cd reembolsos-app
npm install
cp .env.example .env.local
npm run dev
```

Abre http://localhost:3000.

## Ramas

Cada sesión tiene su rama de partida: `sesion-1`, `sesion-2`, … `sesion-6`. Si faltaste a una clase o te atrasaste, cambia a la rama de la sesión siguiente:

```bash
git fetch
git switch sesion-2
```

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS. Supabase y Vercel se incorporan a partir de la sesión 2.

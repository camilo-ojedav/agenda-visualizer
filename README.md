# Agenda Visualizer

Visualizador de **disponibilidad semanal** con dos modos:

- **Público (`/`)** — solo lectura. Muestra la semana en formato calendario con
  bloques **libre/ocupado** y **dos indicadores separados**: disponibilidad
  **online** y **presencial**. No expone títulos (privado).
- **Admin (`/admin`)** — protegido con login (Clerk). Permite crear, editar y
  borrar bloques, navegar por semanas y configurar qué semana se muestra al
  público, el rango de horas, los fines de semana y más.

Responsive (grilla semanal en escritorio, vista por día en móvil), tema
**claro/oscuro** con toggle y zona horaria de **Chile** (`America/Santiago`).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 ·
Drizzle ORM + Neon · Clerk · Zod 4 · date-fns 4 · recharts · motion ·
lucide-react · Vitest. Gestor: **pnpm**.

## Desarrollo local

```bash
pnpm install
pnpm dev
```

Sin variables de entorno la app arranca en **modo demo**: usa datos de ejemplo
en memoria/archivo local (`.data/`) y permite editar sin Clerk ni base de datos.
Ideal para probar la UI.

```bash
pnpm test     # tests unitarios (Vitest)
pnpm build    # build de producción + typecheck
pnpm lint     # ESLint
```

## Configuración real (Clerk + Neon)

1. Copia `.env.example` a `.env.local` y completa:

   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
   CLERK_SECRET_KEY=...
   DATABASE_URL=postgres://...   # Neon
   ADMIN_EMAILS=tucorreo@ejemplo.com   # solo estos correos pueden editar
   ```

2. Crea las tablas en Neon:

   ```bash
   pnpm db:generate   # genera la migración (opcional, deja historial en ./drizzle)
   pnpm db:push       # aplica el esquema a la base de datos
   ```

3. En Clerk crea tu cuenta (ese es "el password que tú creas"). Solo el correo
   incluido en `ADMIN_EMAILS` podrá editar la agenda; cualquier otra cuenta verá
   "No autorizado". (Opcional: desactiva el registro abierto en Clerk.)

## Despliegue en Vercel

1. `git push` del repo a GitHub e impórtalo en Vercel.
2. Carga las 4 variables de entorno (las 3 del stack + `ADMIN_EMAILS`).
3. Provisiona Neon (Marketplace de Vercel o panel de Neon) y ejecuta `pnpm db:push`
   apuntando a la `DATABASE_URL` de producción.

## Cómo funciona la disponibilidad

Cada bloque tiene dos banderas independientes: `availableOnline` y
`availablePresencial`. El estado público se deriva así:

| online | presencial | estado mostrado            |
|:------:|:----------:|----------------------------|
|   ✓    |     ✓      | Disponible online y presencial |
|   ✓    |     ✗      | Disponible online          |
|   ✗    |     ✓      | Disponible presencial      |
|   ✗    |     ✗      | Ocupado / No disponible    |

El **espacio vacío** de la grilla tiene un significado configurable
(por defecto "Disponible online", porque sueles tener más disponibilidad
online): así solo marcas explícitamente lo presencial y lo ocupado.

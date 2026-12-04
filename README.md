# EDILASISTE

Asistente jurídico para ediles de las Juntas Administradoras Locales (JAL) de Popayán, Cauca. Convierte una necesidad territorial en un plan jurídico trazable: conversación con el agente, citas normativas por artículo, borrador de documento y control de términos, todo dentro de un expediente.

## Requisitos

- Node.js 20+
- npm

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). El acceso es de demostración, sin contraseña: en `/login` se elige uno de los perfiles precargados.

## Variables de entorno

Copia `.env.example` a `.env.local` y completa solo el proveedor que quieras usar. Sin claves, la aplicación funciona en modo demostración determinista.

## Scripts

```bash
npm run dev    # servidor de desarrollo
npm run build  # build de producción
npm run start  # servir el build
npm run lint   # eslint
```

## Estructura

- `src/app` — rutas y páginas (App Router de Next.js)
- `src/app/api` — endpoints de auth, chat, expedientes, normas y documentos
- `src/lib` — acceso a datos (SQLite), lógica legal, agente y proveedor de IA
- `src/components` — interfaz
- `corpus/text` — normativa procesada usada como fuente
- `data/` — base SQLite local (no versionada)

# EdilAsiste Cauca

Espacio de trabajo con agente de IA para ediles de las Juntas Administradoras
Locales (JAL) de Popayán, Cauca. Convierte una necesidad territorial en un plan
jurídico trazable: conversación con el agente, citas normativas por artículo,
borrador de documento y control de términos, todo dentro de un expediente.

Piloto: Popayán. Producto en español, mobile-first y con modo demostración
determinista que no depende de servicios externos.

## Manual de uso y presentación

Consulte el [manual de uso y guion de presentación](./MANUAL_DE_USO_Y_PRESENTACION.md)
para conocer el recorrido por los módulos, practicar una demostración y revisar
las limitaciones del piloto.

## Qué incluye

- **Agente jurídico guiado** para diagnosticar la ruta: derecho de petición,
  solicitud de información, control político, proyecto normativo o seguimiento.
- **Plan jurídico** con entidad competente, objetivo, peticiones, evidencia,
  riesgos, faltantes y nivel de preparación.
- **Corpus normativo curado** con norma, artículo, vigencia, texto y enlace a la
  fuente oficial. Incluye normativa nacional y documentos de Popayán (Plan de
  Desarrollo 2024-2027 y POT).
- **Documentos** en DOCX y PDF con hechos, fundamentos, peticiones, anexos,
  firma y advertencia de borrador.
- **Expediente** con conversación, plan, documento, línea de tiempo y estados
  (borrador, radicado, respondido, cerrado).
- **Términos** calculados en días hábiles con festivos colombianos y alertas de
  vencimiento.
- **Análisis de archivos** XLSX y PDF con resúmenes, estadísticas, tablas
  detectadas e informes descargables. Puede cruzar municipio y tema con DANE
  (DIVIPOLA), SECOP II y el catálogo oficial de datos.gov.co. La redacción con
  IA externa y las consultas públicas son opcionales.
- **Modo demostración** cuando no hay clave de IA. El motor usa el corpus local,
  reglas jurídicas y plantillas; no inventa normas.

## Requisitos

- Node.js 20 o superior
- npm

## Desarrollo local

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). La base SQLite se crea y
se siembra automáticamente en `data/edilasiste.db` la primera vez que se usa.

Para probar la compilación de producción:

```bash
npm run build
npm run start
```

## Despliegue en Vercel

Importe el repositorio en Vercel y conserve el framework **Next.js** y los
comandos de compilación predeterminados. El piloto crea su SQLite en `/tmp` al
ejecutarse en Vercel, donde las funciones sí pueden escribir.

Esta base es temporal: los expedientes no tienen persistencia garantizada entre
instancias o reinicios. Úsela solo para demostración; para conservar datos se
debe conectar una base de datos externa. No configure `DATABASE_PATH` en
Vercel. Configure `AUTH_SECRET` con un valor aleatorio largo en las variables
de entorno de Production, Preview y Development.

## Acceso

La cuenta **ANYELASOL** inicia sesión con usuario y contraseña; el usuario se
crea al inicializar la base de datos. Defina `ANYELASOL_PASSWORD` como variable
de entorno secreta en local y en Vercel para habilitarla. No incluya la
contraseña en el código ni en el repositorio. Los perfiles de demostración
adicionales siguen disponibles sin contraseña únicamente para explorar el piloto:

| Perfil | Rol | JAL |
| --- | --- | --- |
| ANYELASOL | Edil | JAL 26 El Sendero |
| Ana María Velasco | Edil | JAL Comuna 5 |
| Jorge Enrique Paz | Edil | JAL Comuna 8 |
| Diana Carolina Ruiz | Edil | JAL Comuna 2 |
| Carlos Andrés Muñoz | Revisor jurídico | Secretaría Jurídica |

## Variables de entorno

Sin variables de entorno, la aplicación funciona en **modo demostración**. Para
conectar un modelo, copie `.env.example` a `.env.local` y configure uno de los
proveedores:

```bash
# OpenAI o compatible
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini
# OPENAI_BASE_URL=https://api.openai.com/v1

# Anthropic
# ANTHROPIC_API_KEY=...
# ANTHROPIC_MODEL=claude-sonnet-4-20250514

# Producción con HTTPS
# AUTH_SECRET=un-secreto-largo-y-aleatorio
# AUTH_COOKIE_SECURE=true
# ANYELASOL_PASSWORD=<configúrela como secreto, no la escriba aquí>

# Ruta alternativa de la base SQLite
# DATABASE_PATH=/ruta/a/edilasiste.db
```

El agente siempre recupera primero el contexto del corpus y solo permite citar
las fuentes suministradas. Si el modelo falla, la aplicación vuelve al motor
determinista.

## Scripts

```bash
npm run dev    # servidor de desarrollo
npm run build  # build de producción
npm run start  # servir el build
npm run lint   # eslint
```

## Estructura

```
src/
  app/                 Rutas y API (Next.js App Router)
  components/          UI, chat, expediente y navegación
  lib/
    ai/provider.ts     Capa opcional OpenAI/Anthropic
    legal/agent.ts     Diagnóstico, plan y citas
    legal/deadline.ts  Días hábiles y festivos de Colombia
    legal/documents.ts Contenido y exportación DOCX/PDF
    auth.ts            Sesión HMAC para la demo
    corpus.ts          Corpus normativo curado
    db.ts              SQLite, siembra, búsqueda y expedientes
corpus/
  text/                Texto procesado del PDM y la Ley 136
data/                  Base de datos local (ignorada por git)
```

## Flujo de demostración

1. Entre como edil y pulse **Nueva solicitud**.
2. Describa un caso, por ejemplo: «En la comuna 5 llevamos meses sin respuesta
   sobre el estado del alcantarillado».
3. Revise el plan y las fuentes citadas.
4. Pulse **Crear expediente y borrador**.
5. Descargue el DOCX o PDF.
6. Marque el expediente como radicado y observe el término.
7. Registre la respuesta o una nota de seguimiento.

## Límites y advertencias

- El módulo de análisis acepta XLSX y PDF de hasta 8 MB; analiza hasta 10.000
  filas de la primera hoja o 20 páginas y procesa los archivos temporalmente, sin guardarlos en
  expedientes. En Vercel, el archivo se procesa en la función del servidor.
- La IA externa para los informes solo se usa tras marcar el consentimiento en
  cada análisis; se envía al proveedor configurado un resumen y una muestra del
  contenido. Sin consentimiento, el procesamiento es local.
- El cruce con fuentes oficiales también requiere activarse en cada análisis.
  Solo se consultan el municipio, departamento y tema indicados; el archivo no
  se envía a DANE, SECOP II ni datos.gov.co. El módulo valida el territorio con
  DIVIPOLA, busca contratos de SECOP II por ubicación y tema, y lista conjuntos
  oficiales del catálogo relacionados con el tema. Son consultas de lectura,
  limitadas y no exhaustivas; confirme los resultados en cada fuente.
- Los PDF escaneados requieren OCR previo. La detección automática de tablas en
  PDF puede no reconocer todas las estructuras.
- Los documentos son **borradores asistidos**. Requieren revisión jurídica,
  ajustes y firma del edil antes de radicarse.
- La herramienta no sustituye la asesoría de un abogado ni la decisión del edil.
- Antes de radicar, verifique la vigencia y el texto completo en la fuente
  oficial enlazada.
- El corpus del piloto es curado y no exhaustivo. La validación jurídica previa
  a producción está a cargo del revisor del piloto.

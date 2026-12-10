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

## Funciones

- **Acceso por perfil:** inicio con contraseña para la cuenta ANYELASOL (Edil ·
  JAL 26 El Sendero) y perfiles de demostración para explorar la aplicación.
- **Panel:** resumen de expedientes, documentos generados, normas del corpus,
  alertas de términos, calendario de festivos y accesos rápidos.
- **Nueva solicitud:** conversación guiada para describir una necesidad;
  diagnóstico de ruta, entidad competente, objetivo, fundamentos, peticiones,
  evidencia sugerida, riesgos, faltantes y preparación del caso.
- **Expedientes y seguimiento:** conservación de conversación, plan, citas,
  documento y línea de tiempo. Permite controlar estados, registrar radicación,
  respuestas y notas, y calcular términos en días hábiles colombianos.
- **Borradores DOCX y PDF:** hechos, fundamentos, solicitudes, anexos y firma
  del edil, con advertencia de revisión antes de radicar.
- **Biblioteca normativa:** búsqueda del corpus nacional y municipal, artículos,
  vigencia y enlaces a fuentes oficiales. Incluye documentos de Popayán, como el
  Plan de Desarrollo 2024-2027 y el POT. Permite buscar en SUIN-Juriscol,
  Función Pública y la normatividad municipal de Popayán. Cada perfil puede
  agregar artículos al corpus de su propia cuenta; debe completar los datos y
  pegar el texto revisado en la fuente oficial. Esos artículos se usan en sus
  búsquedas y citas del asistente, sin modificar el corpus común ni pasar por
  revisión de otra persona.
- **Plantillas:** cinco rutas para iniciar solicitudes —petición, información,
  control político, proyecto normativo y seguimiento— además del diagnóstico
  libre.
- **Análisis de archivos:** carga temporal de Excel XLSX y PDF con resumen,
  hallazgos, estadísticas y un informe Markdown descargable. Para XLSX presenta
  perfiles por columna y gráficos; para PDF extrae texto e intenta detectar
  tablas.
- **Bitácora de gestión:** registro de visitas, reuniones y acciones
  adicionales con estado actualizable, prioridad, entidad, ubicación y
  fotografías. Incluye filtros, resumen visual y exportación CSV. Los registros nuevos y sus
  fotos se guardan localmente por perfil en el navegador; las fotos de ejemplo
  se sirven desde el servidor solo para usuarios autenticados. Los datos
  iniciales son ficticios y están marcados como demostración.
- **Cruce opcional con datos oficiales:** consulta DANE (DIVIPOLA), contratos
  SECOP II y conjuntos relacionados del catálogo datos.gov.co según municipio,
  departamento y tema. El documento no se envía a esas fuentes.
- **IA opcional:** si hay proveedor configurado, puede redactar respuestas del
  agente y, con consentimiento explícito, informes del módulo de análisis. El
  modo demostración usa reglas y corpus local cuando no hay clave de IA.
- **Administración:** vista informativa de perfiles, corpus común y estado del
  piloto. Los artículos personales se gestionan desde la Biblioteca.

## Capturas de pantalla

Vistas del piloto capturadas con Playwright usando datos de demostración:

<table>
  <tr>
    <td><strong>Panel</strong><br><img src="./docs/screenshots/panel.png" width="440" alt="Panel con indicadores, alertas y calendario"></td>
    <td><strong>Nueva solicitud</strong><br><img src="./docs/screenshots/solicitud.png" width="440" alt="Conversación guiada y plan jurídico"></td>
  </tr>
  <tr>
    <td><strong>Expedientes</strong><br><img src="./docs/screenshots/expedientes.png" width="440" alt="Listado de expedientes"></td>
    <td><strong>Biblioteca normativa</strong><br><img src="./docs/screenshots/biblioteca.png" width="440" alt="Búsqueda del corpus normativo"></td>
  </tr>
  <tr>
    <td><strong>Análisis de archivos</strong><br><img src="./docs/screenshots/analisis.png" width="440" alt="Carga y análisis de Excel y PDF con opciones de IA y fuentes oficiales"></td>
    <td><strong>Plantillas</strong><br><img src="./docs/screenshots/plantillas.png" width="440" alt="Rutas disponibles como plantillas"></td>
  </tr>
  <tr>
    <td><strong>Administración</strong><br><img src="./docs/screenshots/administracion.png" width="440" alt="Vista informativa de administración del piloto"></td>
    <td></td>
  </tr>
</table>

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

Esta base es temporal: los expedientes y los artículos personales no tienen
persistencia garantizada entre instancias o reinicios. Úsela solo para
demostración; para conservar datos se debe conectar una base de datos externa.
No configure `DATABASE_PATH` en Vercel. Configure `AUTH_SECRET` con
un valor aleatorio largo en las variables de entorno de Production, Preview y
Development.

## Acceso

La cuenta **ANYELASOL** inicia sesión con usuario y contraseña; el usuario se
crea al inicializar la base de datos. Defina `ANYELASOL_PASSWORD` como variable
de entorno secreta en local y en Vercel para habilitarla. No incluya la
contraseña en el código ni en el repositorio. Los perfiles de demostración
adicionales siguen disponibles sin contraseña para explorar el piloto:

| Perfil | Rol | JAL |
| --- | --- | --- |
| ANYELASOL | Edil | JAL 26 El Sendero |
| RAMON \| MABEL OMAR FELMAN | Edil | JAL Sendero |
| Jorge Iván Muñoz | Edil | JAL Comuna 8 |
| Diana Carolina Paz | Edil | JAL Corregimiento de Santa Bárbara |
| Carlos Andrés Muñoz | Revisor jurídico | Secretaría Jurídica |

## Variables de entorno

Sin variables de entorno, la aplicación funciona en **modo demostración**. Para
conectar un modelo, configure en `.env.local` uno de los proveedores:

```bash
# Google AI Studio / Gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite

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

La aplicación también reconoce `Gemini_API_Key` para instalaciones que ya
tengan esa variable configurada. Mantenga la clave únicamente en el servidor:
no la comparta ni use un prefijo `NEXT_PUBLIC_`.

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
    ai/provider.ts     Capa opcional Gemini/OpenAI/Anthropic
    legal/agent.ts     Diagnóstico, plan y citas
    legal/deadline.ts  Días hábiles y festivos de Colombia
    legal/documents.ts Contenido y exportación DOCX/PDF
    auth.ts            Sesión HMAC para la demo
    corpus.ts          Corpus normativo curado
    db.ts              SQLite, siembra, búsqueda y expedientes
docs/
  screenshots/         Capturas Playwright de los módulos del piloto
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
- La búsqueda nacional usa Bing para descubrir resultados de SUIN-Juriscol y
  Función Pública; solo se muestran enlaces HTTPS de fuentes oficiales. Los
  términos de búsqueda se envían a Bing, pero no se envían archivos. La
  normatividad de Popayán se consulta directamente. Si Bing no encuentra una
  fuente nacional, se ofrece su portal oficial para búsqueda manual. Cada
  artículo que el usuario agrega queda en el corpus de su perfil y no se comparte
  con el corpus común. Antes de guardarlo, el usuario debe transcribir y confirmar
  el texto completo consultado en la fuente oficial.
- Los perfiles de demostración no tienen contraseña: cualquiera puede iniciar
  sesión con esos perfiles y acceder a su corpus asociado. La separación es por
  perfil, no una garantía de identidad privada. En Vercel, además, SQLite en
  `/tmp` no garantiza conservar los artículos entre instancias o reinicios.

# Manual de uso y presentación de EdilAsiste

## 1. Propósito

EdilAsiste es un piloto para apoyar a ediles de las Juntas Administradoras
Locales (JAL) de Popayán. Ayuda a organizar una necesidad de la comunidad,
identificar una posible ruta jurídica, consultar fuentes normativas, preparar
un borrador y hacer seguimiento a sus términos.

La aplicación **no presenta ni radica documentos en nombre del usuario**. Los
documentos generados son borradores que deben verificarse, ajustarse, firmarse
y radicarse por la persona responsable.

## 2. Cómo ingresar

1. Abra la dirección web donde está desplegado el piloto.
2. Seleccione **Entrar al piloto**.
3. Para la cuenta **ANYELASOL**, escriba ese usuario y la contraseña asignada.
   La variable secreta `ANYELASOL_PASSWORD` debe estar configurada en el
   entorno del despliegue. Los perfiles de demostración siguen disponibles sin
   contraseña para explorar el piloto.
4. Se abrirá el panel de trabajo. Para salir, use **Cerrar sesión** en el menú
   lateral.

La cuenta **ANYELASOL — Edil · JAL 26 El Sendero** inicia con contraseña. Los
perfiles de demostración no tienen contraseña; cualquier visitante puede
ingresar con uno de ellos. No los use para información que requiera privacidad
de identidad.

## 3. Módulos y funciones

### Panel

Es la pantalla inicial después del ingreso. Resume la actividad del perfil:

- Expedientes activos, próximos a vencer y documentos generados.
- Cantidad de normas y artículos disponibles en el corpus.
- Expedientes recientes y acceso para verlos todos.
- Alertas de términos, si hay solicitudes radicadas con fechas límite próximas.
- Accesos rápidos a una solicitud, la biblioteca normativa y las plantillas.
- Próximos festivos colombianos, relevantes para el cálculo de días hábiles.

### Nueva solicitud: conversación con el agente

En **Nueva solicitud**, el usuario describe el problema con sus propias
palabras. Puede comenzar con una sugerencia de ejemplo o escribir el caso en el
cuadro de conversación.

Para obtener un análisis más útil, incluya cuando los conozca:

- Qué ocurrió y a quién afecta.
- Lugar, fechas y entidad relacionada.
- Qué gestiones o solicitudes previas se hicieron.
- Qué respuesta o resultado se busca.
- Qué soportes existen: fotos, oficios, radicados, actas o testimonios.

El agente propone una ruta entre cinco tipos:

1. **Derecho de petición:** solicitud formal para que una entidad responda de
   fondo.
2. **Solicitud de información:** petición de documentos, copias o información
   pública.
3. **Control político:** proposición, citación o debate desde la JAL.
4. **Proyecto de acuerdo o resolución:** iniciativa normativa, según la
   competencia.
5. **Seguimiento y términos:** seguimiento de una petición previa, respuesta o
   posible vencimiento.

Mientras avanza la conversación, el panel de la derecha muestra el plan
propuesto: tipo de solicitud, entidad destinataria, objetivo, nivel de
preparación, término estimado, información faltante, peticiones sugeridas,
fuentes citadas y advertencias.

El usuario puede complementar el caso y volver a enviarlo. **Reiniciar
conversación** limpia el análisis actual. Cuando exista información suficiente
o se decida continuar, seleccione **Crear expediente y borrador**. El sistema
guarda la conversación, el plan, las fuentes y un borrador, y abre la página del
expediente.

El agente puede funcionar en dos modos:

- **Motor demo:** análisis determinista con el corpus y las reglas locales; no
  requiere una clave de proveedor de IA.
- **IA conectada:** usa el proveedor configurado para redactar respuestas, con
  el corpus como contexto. Si el proveedor falla, la aplicación puede volver al
  modo demo.

El indicador **Demo** o **IA conectada** muestra cuál está activo.

### Plantillas

Presenta cinco rutas para iniciar un caso con un tipo precargado. Cada tarjeta
resume su propósito, referencia normativa y término orientativo cuando aplica.
Al elegir **Usar esta plantilla**, se abre una nueva conversación ya orientada
a esa ruta; el agente todavía debe analizar el caso concreto.

Si no se sabe qué tipo elegir, use **Diagnóstico libre** para comenzar sin
precargar una ruta.

### Expedientes

Reúne las solicitudes guardadas. Se puede filtrar la lista por estado:

- Todos.
- Borradores.
- Radicados.
- Respondidos.
- Cerrados.

Al abrir un expediente se consultan el plan, las fuentes, el documento, la
conversación y la línea de tiempo de seguimiento.

#### Pestaña Resumen

Muestra el objetivo y resumen del caso, las peticiones propuestas, la evidencia
o anexos sugeridos, las fuentes normativas y los riesgos o advertencias.

#### Pestaña Documento

Permite revisar el borrador antes de descargarlo. Si el documento está
disponible, ofrece exportarlo en:

- **DOCX**, para continuar la edición en un procesador de texto.
- **PDF**, para revisar o compartir una versión de lectura.

Verifique nombres, fechas, entidad destinataria, hechos, solicitudes, citas y
anexos antes de firmar o radicar.

#### Pestaña Conversación

Conserva el intercambio original entre el usuario y el agente, incluidas las
fuentes asociadas a las respuestas.

#### Pestaña Seguimiento

Muestra la línea de tiempo del expediente y orienta el siguiente paso según el
estado actual.

### Radicación, respuesta y notas

Las acciones dependen del estado del expediente:

- **Borrador:** indique la fecha real de radicación y seleccione **Marcar como
  radicado**. A partir de esa fecha se calcula el término aplicable cuando la
  ruta tiene un plazo configurado.
- **Radicado:** puede registrar una respuesta, añadir una nota de seguimiento o
  cerrar el expediente.
- **Respondido:** puede agregar notas o actualizar el registro de respuesta. En
  la interfaz actual, la acción para cerrar solo aparece mientras está
  radicado.
- **Cerrado:** el expediente queda marcado como terminado.

Las notas permiten registrar gestiones, llamadas, documentos recibidos o un
resumen de la respuesta. El cálculo de días hábiles excluye fines de semana y
festivos colombianos. Para rutas cuyo plazo depende del reglamento o del trámite
interno, el sistema no calcula un término numérico automático.

### Biblioteca normativa

Permite consultar el corpus del piloto, que combina normativa nacional y
documentos municipales de Popayán.

- Use el campo de búsqueda para encontrar temas, normas o artículos.
- Filtre por **Todo el corpus**, **Normativa nacional** o **Popayán**.
- Abra una norma para leer sus artículos, temas y estado de vigencia.
- Use el enlace **Fuente oficial** para contrastar el contenido con su fuente.
- En **Buscar en fuentes oficiales**, consulte SUIN-Juriscol, Función Pública y
  la lista de normatividad de la Alcaldía de Popayán. Para SUIN y Función
  Pública, el término se envía a Bing y los resultados se filtran para mostrar
  únicamente enlaces de esos dominios oficiales; Popayán se consulta
  directamente. Si Bing no encuentra páginas indexadas de una fuente nacional,
  se ofrece un enlace para continuar en su portal oficial.
- Pulse **Agregar a mi corpus** y complete la identificación, tipo, año y
  artículo. Abra la fuente oficial y pegue el texto completo del artículo;
  confirme que corresponde al texto consultado, no al resumen del buscador.
- El artículo queda de inmediato en el corpus privado de su perfil, aparece en
  la biblioteca y puede usarse como cita en sus consultas al asistente. No se
  incorpora al corpus común ni requiere aprobación de un revisor.
- Puede agregar varios artículos de una misma norma y quitar los propios desde
  **Biblioteca normativa**.

Las citas del agente combinan el corpus común con los artículos del perfil
activo. El texto personal conserva su enlace y estado **por verificar**; confirme
la vigencia antes de usarlo en un documento.

### Análisis de archivos

En **Análisis de archivos** se puede cargar un Excel XLSX o un PDF de hasta
8 MB. El módulo procesa el contenido temporalmente y presenta un informe con
resumen y hallazgos:

- Para Excel, analiza la primera hoja del libro, hasta 10.000 filas y 40
  columnas. Muestra tipos de columna, valores vacíos, estadísticas de columnas
  numéricas, una vista previa de filas y un gráfico básico.
- Para PDF, procesa hasta 20 páginas, extrae texto y trata de detectar tablas.
  Muestra una vista previa del texto, palabras frecuentes y las tablas
  reconocidas. Los PDF escaneados necesitan OCR previo.
- **Descargar informe** genera un archivo Markdown con el resumen e
  interpretación.
- **Usar IA externa para redactar el informe** es opcional. Al marcar la casilla,
  se envían al proveedor configurado el resumen y una muestra del contenido.
  Sin marcarla, el análisis se calcula en el servidor y no requiere proveedor
  externo.
- **Cruzar con DANE, SECOP II y datos.gov.co** también es opcional. Marque la
  casilla e indique el municipio, departamento y tema que aparece en el
  documento. El módulo verifica el municipio y su código DIVIPOLA publicado por
  DANE, busca contratos de SECOP II para ese territorio y término, y propone
  conjuntos del catálogo oficial de datos.gov.co relacionados con el tema. En
  el resultado puede abrir las fuentes y revisar una muestra de hasta ocho
  contratos; el informe descargable incorpora las referencias.
- Al consultar fuentes oficiales, **solo se envían municipio, departamento y
  tema** a la plataforma de datos abiertos. El archivo, sus filas y el texto
  extraído no se envían a esas fuentes. La búsqueda del catálogo muestra hasta
  cinco conjuntos etiquetados como oficiales y la consulta de contratos es una
  muestra limitada; no representa necesariamente todos los datos relacionados.
- Use términos breves que se encuentren en el documento (por ejemplo,
  “alcantarillado” o “parque”). Compruebe que el municipio y departamento
  coincidan con DIVIPOLA. Los resultados son referencias públicas; verifique
  filtros, cifras, estado y vigencia en las páginas oficiales antes de usarlos.

### Bitácora de gestión

En **Bitácora** puede registrar actividades adicionales a sus expedientes:
visitas territoriales, reuniones, gestiones comunitarias y seguimientos.
Cada registro incluye fecha, categoría, entidad, ubicación, estado, prioridad
y notas; el estado puede actualizarse desde el historial. Puede adjuntar hasta
tres fotografías por gestión (800 KB cada una), filtrar y buscar el historial,
revisar el resumen de estados y exportar los resultados visibles a CSV. Los
registros y las fotos que agregue se guardan en el navegador que está usando,
separados por perfil; no se envían al servidor. Los registros precargados son
ficticios. La galería muestra las siete fotos de ejemplo de
`docs/Examples/fotos`, servidas solo a usuarios autenticados.

El archivo y el resultado no se guardan en expedientes. Revise las estadísticas
y los hallazgos contra el archivo original; un resumen automatizado puede
omitir contexto o interpretar mal una estructura.

### Administración del piloto

Es una vista informativa con estadísticas del corpus, fragmentos indexados,
perfiles de usuario y modo activo del agente. También presenta criterios para
la revisión jurídica del contenido.

La pantalla no ofrece herramientas para editar usuarios ni para modificar el
corpus desde la interfaz.

## 4. Ejemplo guiado para una demostración

### Caso de ejemplo

Una comunidad solicita copias del contrato y conocer el avance de una obra en
un parque de su sector.

### Recorrido

1. Ingrese con un perfil edil de demostración.
2. En el Panel, muestre los indicadores y seleccione **Nueva solicitud**.
3. Escriba, por ejemplo:  
   *“La comunidad quiere conocer el avance de la obra del parque del barrio.
   Solicitamos copia del contrato, los estudios previos, el cronograma y el
   estado de los pagos. La obra parece estar detenida desde hace dos meses.”*
4. Envíe el mensaje y revise la respuesta, el tipo de ruta sugerida, la entidad,
   las fuentes y los datos que el agente pide confirmar.
5. Si falta información, añada un mensaje con hechos o soportes conocidos.
   Recuerde que las respuestas son propuestas para revisar.
6. Seleccione **Crear expediente y borrador**.
7. En el expediente, presente primero **Resumen** y después **Documento**.
   Revise el contenido y muestre las opciones DOCX y PDF.
8. Vuelva a la vista de acciones. Para una demostración del seguimiento, use
   una fecha de radicación de ejemplo y seleccione **Marcar como radicado**.
9. Abra **Seguimiento** para mostrar el evento de radicación y el control del
   plazo.
10. Registre una nota o una respuesta ficticia claramente identificada como
    demostración.
11. Visite la **Biblioteca normativa** para mostrar búsqueda, filtros y enlaces
    a fuentes. Finalice aclarando que las citas deben verificarse.

Use datos ficticios en la presentación. No introduzca datos personales,
información reservada ni documentos reales de ciudadanos.

## 5. Guion breve para diapositivas

### Diapositiva 1 — El reto

**Mensaje:** Las necesidades de la comunidad requieren organizar hechos,
identificar la entidad y escoger una ruta de actuación.

**Demostración:** Presente el caso del parque o una necesidad ficticia de la
comuna.

### Diapositiva 2 — ¿Qué propone EdilAsiste?

**Mensaje:** Un espacio de trabajo que conecta conversación guiada, fuentes,
borradores y seguimiento en un expediente.

**Demostración:** Muestre el Panel y el indicador del modo demo o IA.

### Diapositiva 3 — Del relato al plan

**Mensaje:** El edil describe el caso; el agente organiza la información y
propone una ruta, entidad, peticiones, fuentes y datos faltantes.

**Demostración:** Envíe el caso de ejemplo en Nueva solicitud y lea el plan.

### Diapositiva 4 — Fuentes y documento

**Mensaje:** Las fuentes pueden inspeccionarse; el borrador queda disponible
para revisión y descarga.

**Demostración:** Abra las citas, el documento y las opciones DOCX/PDF.

### Diapositiva 5 — Trazabilidad

**Mensaje:** El expediente conserva conversación, plan, documento, estado y
eventos de seguimiento.

**Demostración:** Marque la radicación de ejemplo y muestre el término y la
línea de tiempo.

### Diapositiva 6 — Uso responsable

**Mensaje:** La herramienta apoya el trabajo; la decisión, verificación,
radicación y firma siguen en manos humanas.

**Demostración:** Abra la Biblioteca y el enlace a la fuente oficial. Cierre
con las limitaciones del piloto.

## 6. Límites y recomendaciones

- Los perfiles de acceso son de demostración y no equivalen a cuentas seguras
  con credenciales personales.
- El corpus es limitado al piloto y debe verificarse contra las fuentes
  oficiales antes de usar una cita en un documento.
- El término mostrado es una orientación automatizada. Confirme el plazo
  aplicable a la solicitud y el cómputo desde la fecha real de radicación.
- Los documentos son borradores. Requieren revisión jurídica, ajustes,
  aprobación, firma y radicación por las personas competentes.
- En el despliegue de demostración sobre Vercel, la SQLite local se almacena en
  espacio temporal. No se debe asumir que los expedientes ni los artículos
  personales persistirán entre reinicios o instancias. Para conservarlos se
  requiere una base de datos externa configurada para producción.
- Los perfiles de demostración no tienen contraseña. Aunque los artículos se
  separan por perfil, cualquier persona puede entrar con esos perfiles y ver
  los artículos asociados. La separación no garantiza privacidad de identidad.
- Las búsquedas nacionales envían únicamente los términos escritos a Bing;
  no se envían archivos. Los resultados pueden ser incompletos y deben
  verificarse directamente en los portales oficiales.
- No cargue información sensible ni use el piloto como archivo oficial de
  expedientes.
- Para el módulo de análisis, no autorice el envío a IA externa de archivos que
  contengan información que no esté permitido compartir con el proveedor.
- Las consultas externas del módulo de análisis no modifican las bases oficiales
  y no guardan los documentos cargados. El catálogo y SECOP pueden cambiar o
  limitar el acceso; confirme siempre los registros directamente en sus fuentes.

## 7. Resumen de un minuto

> EdilAsiste ayuda a convertir una necesidad de la comunidad en un plan de
> actuación. El usuario describe el caso, revisa la ruta y las fuentes
> propuestas, genera un borrador y conserva el proceso en un expediente con
> estado y seguimiento. La herramienta apoya el trabajo del edil, pero no
> reemplaza la revisión jurídica ni radica o firma documentos por él.

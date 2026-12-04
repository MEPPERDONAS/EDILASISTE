export type CorpusArticle = {
  article: string;
  title: string;
  text: string;
  topics: string[];
  status?: "vigente" | "modificado" | "derogado";
  sourceUrl?: string;
};

export type CorpusNorm = {
  id: string;
  code: string;
  title: string;
  type: "constitucion" | "ley" | "decreto" | "acuerdo" | "plan" | "concepto";
  scope: "nacional" | "municipal" | "departamental";
  year: number;
  status: "vigente" | "modificado" | "derogado";
  entity: string;
  url: string;
  summary: string;
  articles: CorpusArticle[];
};

const S = "https://www.secretariasenado.gov.co/senado/basedoc";

/**
 * Corpus curado para el piloto de Popayán.
 *
 * Reglas de curaduría:
 * - Cada fragmento identifica norma, artículo y vigencia.
 * - Los textos son extractos o síntesis fieles; no sustituyen el texto oficial.
 * - Antes de producción, cada fragmento debe ser validado por el revisor jurídico.
 */
export const CORPUS: CorpusNorm[] = [
  {
    id: "constitucion-1991",
    code: "Constitución Política de 1991",
    title: "Constitución Política de Colombia",
    type: "constitucion",
    scope: "nacional",
    year: 1991,
    status: "vigente",
    entity: "Asamblea Nacional Constituyente",
    url: "https://www.constitucioncolombia.com",
    summary:
      "Norma superior. Reconoce el derecho de petición (art. 23) y la existencia y funciones de las juntas administradoras locales (art. 318).",
    articles: [
      {
        article: "Artículo 23",
        title: "Derecho de petición",
        text: "Toda persona tiene derecho a presentar peticiones respetuosas a las autoridades por motivos de interés general o particular y a obtener pronta resolución. El legislador podrá reglamentar su ejercicio ante organizaciones privadas para garantizar los derechos fundamentales.",
        topics: ["derecho de petición", "petición", "autoridades", "respuesta"],
      },
      {
        article: "Artículo 318",
        title: "Juntas administradoras locales",
        text: "Con el fin de mejorar la prestación de los servicios y asegurar la participación de la ciudadanía en el manejo de los asuntos públicos de carácter local, los concejos podrán dividir sus municipios en comunas, cuando se trate de áreas urbanas, y en corregimientos, en el caso de las áreas rurales. En cada una de las comunas o corregimientos habrá una junta administradora local de elección popular, integrada por el número de miembros que determine la ley, que tendrá las siguientes funciones: 1. Participar en la elaboración de los planes y programas municipales de desarrollo económico y social y de obras públicas. 2. Vigilar y controlar la prestación de los servicios públicos municipales y promover la participación ciudadana. 3. Presentar propuestas de inversión ante las autoridades nacionales, departamentales y municipales encargadas de la elaboración de los respectivos planes de inversión. 4. Distribuir, apropiar e invertir las partidas globales que les asigne el presupuesto municipal. 5. Las demás que determine la ley.",
        topics: ["JAL", "ediles", "comunas", "corregimientos", "participación", "control"],
      },
    ],
  },
  {
    id: "ley-136-1994",
    code: "Ley 136 de 1994",
    title: "Régimen municipal — organización y funcionamiento de los municipios",
    type: "ley",
    scope: "nacional",
    year: 1994,
    status: "vigente",
    entity: "Congreso de la República",
    url: "https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=329",
    summary:
      "Desarrolla la organización municipal y el régimen de las juntas administradoras locales. Modificada, entre otras, por la Ley 1551 de 2012. Es la norma base para las funciones de los ediles.",
    articles: [
      {
        article: "Artículo 119",
        title: "Juntas administradoras locales",
        text: "En cada una de las comunas o corregimientos habrá una junta administradora local, integrada por no menos de cinco (5) ni más de nueve (9) miembros, elegidos por votación popular para períodos de tres (3) años que deberán coincidir con el período de los concejos municipales. Los miembros de las juntas administradoras locales cumplirán sus funciones ad honorem. (Texto modificado por el artículo 42 de la Ley 1551 de 2012).",
        topics: ["JAL", "ediles", "composición", "elección", "período"],
      },
      {
        article: "Artículo 120",
        title: "Actos de las Juntas Administradoras Locales",
        text: "Los actos de las juntas administradoras locales se denominarán resoluciones.",
        topics: ["JAL", "resoluciones", "actos administrativos"],
      },
      {
        article: "Artículo 131",
        title: "Funciones de las Juntas Administradoras Locales",
        text: "Las Juntas Administradoras Locales, además de las que les asigna el artículo 318 de la Constitución Política, ejercerán las siguientes funciones: 1. Presentar proyectos de acuerdo al Concejo Municipal relacionados con el objeto de sus funciones. 2. Recomendar la aprobación de determinados impuestos y contribuciones. 3. Promover, en coordinación con las diferentes instituciones cívicas y juntas de acción comunal, la activa participación de los ciudadanos en asuntos locales. 4. Fomentar la microempresa, famiempresa, empresas comunitarias de economía solidaria, talleres mixtos, bancos de tierra, bancos de maquinaria y actividades similares. 5. Colaborar a los habitantes de la comuna o corregimiento en la defensa de los derechos fundamentales consagrados en la Constitución Política, tales como el derecho de petición y la acción de tutela. 6. Elaborar ternas para el nombramiento de corregidores. 7. Ejercer las funciones que le deleguen el Concejo y otras autoridades locales. 8. Rendir concepto acerca de la conveniencia de las partidas presupuestales solicitadas a la administración o propuestas por el alcalde, antes de la presentación del proyecto al Concejo Municipal. Para estos efectos, el alcalde está obligado a brindar a los miembros de las Juntas toda la información disponible. 9. Ejercer, respecto de funcionarios de libre nombramiento y remoción que ejerzan funciones desconcentradas, en la respectiva comuna o corregimiento, los derechos de postulación y veto, conforme a la reglamentación que expida el Concejo Municipal. 10. Presentar planes y proyectos de inversión social relativos a su jurisdicción. 11. Convocar y celebrar las audiencias públicas que consideren convenientes para el ejercicio de sus funciones. 12. Celebrar al menos dos cabildos abiertos por período de sesiones. 13. Distribuir partidas globales con sujeción a los planes de desarrollo del municipio, atendiendo las necesidades básicas insatisfechas de los corregimientos y comunas y garantizando la participación ciudadana. Parágrafo 1. Para los efectos presupuestales que se desprenden de las atribuciones previstas en el presente artículo, los alcaldes consultarán las diferentes Juntas Administradoras Locales, previamente a la elaboración y presentación de los planes de inversión y presupuesto anual. Parágrafo 2. El desconocimiento por parte de las autoridades locales de la participación ciudadana determinada en esta ley constituye causal de mala conducta.",
        topics: [
          "JAL",
          "funciones",
          "proyectos de acuerdo",
          "presupuesto",
          "participación",
          "control",
          "inversión",
          "cabildo abierto",
          "derecho de petición",
        ],
      },
      {
        article: "Artículo 132",
        title: "Reglamento interno",
        text: "Las Juntas Administradoras Locales expedirán su propio reglamento en el cual se determinen sus sesiones y, en general, el régimen de su organización y funcionamiento.",
        topics: ["JAL", "reglamento interno", "sesiones"],
      },
      {
        article: "Artículo 134",
        title: "Coordinación",
        text: "Para el ejercicio de sus funciones las Juntas Administradoras Locales actuarán de manera coordinada con todas las autoridades municipales y colaborarán con ellas.",
        topics: ["JAL", "coordinación", "autoridades municipales"],
      },
      {
        article: "Artículo 135",
        title: "Concertación",
        text: "Las Juntas Administradoras Locales promoverán reuniones con asociaciones cívicas, profesionales, comunitarias, sindicales, juveniles, benéficas o de utilidad común no gubernamentales, cuyo radio de actividades esté circunscrito a la respectiva comuna o corregimiento, a fin de consultar prioridad en la inversión o ejecución de obras públicas que sean de su cargo.",
        topics: ["JAL", "concertación", "comunidad", "priorización", "obras"],
      },
    ],
  },
  {
    id: "ley-1437-2011",
    code: "Ley 1437 de 2011 — CPACA",
    title: "Código de Procedimiento Administrativo y de lo Contencioso Administrativo",
    type: "ley",
    scope: "nacional",
    year: 2011,
    status: "modificado",
    entity: "Congreso de la República",
    url: `${S}/ley_1437_2011.html`,
    summary:
      "Regula el procedimiento administrativo. Su título sobre derecho de petición fue sustituido por la Ley 1755 de 2015. El artículo 14 fija los términos de respuesta.",
    articles: [
      {
        article: "Artículo 14",
        title: "Términos para resolver las distintas modalidades de peticiones",
        text: "Salvo norma legal especial y so pena de sanción disciplinaria, toda petición deberá resolverse dentro de los quince (15) días siguientes a su recepción. Estará sometida a término especial la resolución de las siguientes peticiones: 1. Las peticiones de documentos y de información deberán resolverse dentro de los diez (10) días siguientes a la recepción de la petición. Si en esos términos no se manifiesta la autoridad, se entenderá que la solicitud ha sido aceptada y, por consiguiente, no podrá negarse la entrega de los documentos solicitados, salvo que exista reserva legal. 2. Las peticiones mediante las cuales se eleva una consulta a las autoridades en relación con las materias a su cargo deberán resolverse dentro de los treinta (30) días siguientes a su recepción. Parágrafo. Cuando excepcionalmente no fuere posible resolver la petición en los plazos aquí señalados, la autoridad deberá informar de inmediato, y en todo caso antes del vencimiento del término, al peticionario, las razones de la demora y señalar el plazo en que resolverá, el cual no podrá exceder del doble del inicialmente previsto. (Texto sustituido por el artículo 1 de la Ley 1755 de 2015).",
        topics: ["términos", "15 días", "10 días", "30 días", "prórroga", "silencio administrativo"],
      },
      {
        article: "Artículo 83",
        title: "Silencio administrativo positivo",
        text: "Transcurridos tres (3) meses contados a partir de la presentación de una petición sin que se haya notificado decisión que la resuelva, se entenderá que esta es positiva. La ocurrencia del silencio administrativo positivo no exime a la autoridad de responsabilidad. (Síntesis: la regla general tiene excepciones legales; para peticiones de documentos e información opera el silencio positivo en los términos del artículo 14).",
        topics: ["silencio administrativo", "silencio positivo", "tres meses", "respuesta"],
      },
    ],
  },
  {
    id: "ley-1755-2015",
    code: "Ley 1755 de 2015",
    title: "Regulación del derecho fundamental de petición",
    type: "ley",
    scope: "nacional",
    year: 2015,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_1755_2015.html`,
    summary:
      "Sustituye el título del derecho de petición del CPACA. Define términos, contenido mínimo, competencia y reglas de respuesta. Es la norma principal para las solicitudes de los ediles.",
    articles: [
      {
        article: "Artículo 14",
        title: "Términos para resolver las distintas modalidades de peticiones",
        text: "Salvo norma legal especial y so pena de sanción disciplinaria, toda petición deberá resolverse dentro de los quince (15) días siguientes a su recepción. Estará sometida a término especial la resolución de las siguientes peticiones: 1. Las peticiones de documentos y de información deberán resolverse dentro de los diez (10) días siguientes a la recepción de la petición. Si en esos términos no se manifiesta la autoridad, se entenderá que la solicitud ha sido aceptada y, por consiguiente, no podrá negarse la entrega de los documentos solicitados, salvo que exista reserva legal. 2. Las peticiones mediante las cuales se eleva una consulta a las autoridades en relación con las materias a su cargo deberán resolverse dentro de los treinta (30) días siguientes a su recepción. Parágrafo. Cuando excepcionalmente no fuere posible resolver la petición en los plazos aquí señalados, la autoridad deberá informar de inmediato, y en todo caso antes del vencimiento del término, al peticionario, las razones de la demora y señalar el plazo en que resolverá, el cual no podrá exceder del doble del inicialmente previsto.",
        topics: ["términos", "15 días", "10 días", "30 días", "prórroga", "silencio administrativo"],
      },
      {
        article: "Artículo 16",
        title: "Contenido de las peticiones",
        text: "Toda petición deberá contener, por lo menos: 1. La designación de la autoridad a la que se dirige. 2. El nombre y apellidos completos del solicitante y de su representante y/o apoderado, si es el caso, con indicación de su documento de identidad y de la dirección donde recibirá correspondencia. El peticionario podrá agregar el número de fax o la dirección electrónica. Si el peticionario es una persona privada que deba estar inscrita en el registro mercantil, estará obligada a indicar su dirección electrónica. 3. El objeto de la petición. 4. Las razones o fundamentos que la sustentan. 5. La relación de los documentos que se acompañan, si es del caso. 6. La firma del peticionario, cuando fuere el caso. Parágrafo. Cuando la petición se presente verbalmente, ella deberá efectuarse en la oficina o dependencia que cada entidad defina para ese efecto.",
        topics: ["requisitos", "contenido", "petición", "firma", "documentos", "objeto"],
      },
      {
        article: "Artículo 21",
        title: "Funcionario sin competencia",
        text: "Si la autoridad a quien se dirige la petición no es la competente, se informará de inmediato al interesado si este actúa verbalmente, o dentro de los cinco (5) días siguientes al de la recepción, si obró por escrito. Dentro del término señalado remitirá la petición al competente y enviará copia del oficio remisorio al peticionario o, en caso de no existir funcionario competente, así se lo comunicará. Los términos para decidir o responder se contarán a partir del día siguiente a la recepción de la petición por el funcionario competente.",
        topics: ["competencia", "remisión", "funcionario", "términos"],
      },
      {
        article: "Artículo 32",
        title: "Derecho de petición ante organizaciones privadas",
        text: "Las organizaciones privadas que presten servicios públicos o que desarrollen actividades de interés público deberán atender las peticiones respetuosas que les formulen los ciudadanos, en los términos y condiciones señalados en la ley. (Síntesis: la ley extiende deberes de respuesta a ciertos particulares; para empresas de servicios públicos aplica además la Ley 142 de 1994).",
        topics: ["particulares", "servicios públicos", "empresas", "petición"],
      },
    ],
  },
  {
    id: "ley-1712-2014",
    code: "Ley 1712 de 2014",
    title: "Ley de Transparencia y del Derecho de Acceso a la Información Pública",
    type: "ley",
    scope: "nacional",
    year: 2014,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_1712_2014.html`,
    summary:
      "Regula el acceso a la información pública. Permite solicitar información sin motivación y fija reglas de respuesta, reserva y entrega. Se articula con el derecho de petición.",
    articles: [
      {
        article: "Artículo 25",
        title: "Solicitud de información pública",
        text: "Síntesis curada: la solicitud de información pública puede presentarse por escrito, por medios electrónicos o verbalmente. Debe identificar al solicitante, describir la información requerida y señalar la modalidad de entrega. No se puede exigir al solicitante motivar o justificar su petición. La entidad debe orientar al ciudadano cuando la solicitud sea imprecisa.",
        topics: ["solicitud de información", "acceso", "sin motivación", "entrega"],
      },
      {
        article: "Artículo 26",
        title: "Respuesta a la solicitud de información pública",
        text: "Síntesis curada: la respuesta debe ser oportuna, completa, veraz y de calidad. La entidad debe indicar si la información existe, la dependencia que la posee, la fecha de su creación y, cuando haya reserva, la norma que la establece. El plazo general para responder es de diez (10) días hábiles, sin perjuicio de las reglas especiales del derecho de petición.",
        topics: ["respuesta", "10 días", "calidad", "reserva", "información pública"],
      },
    ],
  },
  {
    id: "ley-142-1994",
    code: "Ley 142 de 1994",
    title: "Régimen de los servicios públicos domiciliarios",
    type: "ley",
    scope: "nacional",
    year: 1994,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_0142_1994.html`,
    summary:
      "Régimen de acueducto, alcantarillado, aseo, energía y gas. Fija un término especial de 15 días hábiles para que las empresas respondan peticiones, quejas y recursos, con silencio administrativo positivo.",
    articles: [
      {
        article: "Artículo 158",
        title: "Del término para responder el recurso",
        text: "La empresa responderá los recursos, quejas y peticiones dentro del término de quince (15) días hábiles contados a partir de la fecha de su presentación. Pasado ese término, salvo que se demuestre que el suscriptor o usuario auspició la demora o que se requirió la práctica de pruebas, se entenderá que el recurso ha sido resuelto en forma favorable a él.",
        topics: ["servicios públicos", "15 días hábiles", "silencio positivo", "acueducto", "alcantarillado", "aseo"],
      },
    ],
  },
  {
    id: "ley-1757-2015",
    code: "Ley 1757 de 2015",
    title: "Estatuto de la participación democrática",
    type: "ley",
    scope: "nacional",
    year: 2015,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_1757_2015.html`,
    summary:
      "Desarrolla el derecho de participación ciudadana y los mecanismos de participación. Es la base para cabildos abiertos, audiencias públicas y control social de la gestión municipal.",
    articles: [
      {
        article: "Artículo 2",
        title: "Derecho de participación democrática",
        text: "Síntesis curada: la participación ciudadana es un derecho y un principio constitucional. Las autoridades deben promover y garantizar los mecanismos de participación, informar de manera comprensible y facilitar el control social de la gestión pública.",
        topics: ["participación", "control social", "cabildo abierto", "audiencia pública", "gestión pública"],
      },
      {
        article: "Artículo 44",
        title: "Audiencias públicas",
        text: "Síntesis curada: las audiencias públicas son espacios de deliberación y rendición de cuentas. La autoridad convoca, presenta la información y responde las preguntas de la ciudadanía. Los ediles pueden solicitarlas o participar en ellas para ejercer control político y social.",
        topics: ["audiencia pública", "rendición de cuentas", "control político", "participación"],
      },
    ],
  },
  {
    id: "ley-850-2003",
    code: "Ley 850 de 2003",
    title: "Veedurías ciudadanas",
    type: "ley",
    scope: "nacional",
    year: 2003,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_0850_2003.html`,
    summary:
      "Regula las veedurías ciudadanas como mecanismo de vigilancia de la gestión pública. Útil para articular el control social de la JAL con la comunidad.",
    articles: [
      {
        article: "Artículo 1",
        title: "Veeduría ciudadana",
        text: "Es el mecanismo democrático de representación que le permite a los ciudadanos o a las diferentes organizaciones comunitarias ejercer vigilancia sobre la gestión pública, respecto de las autoridades administrativas, políticas, judiciales, electorales, legislativas y órganos de control, así como de las entidades públicas o privadas, organizaciones no gubernamentales de carácter nacional o internacional que operen en el país, encargadas de la ejecución de un programa, proyecto, contrato o de la prestación de un servicio público.",
        topics: ["veeduría", "control social", "vigilancia", "gestión pública"],
      },
      {
        article: "Artículo 2",
        title: "Constitución de veedurías",
        text: "Síntesis curada: las veedurías pueden constituirse por personas naturales o jurídicas, de forma individual o colectiva, para vigilar programas, proyectos, contratos o servicios públicos. Deben inscribirse ante la autoridad competente y actuar con objetividad y transparencia.",
        topics: ["veeduría", "constitución", "inscripción", "comunidad"],
      },
    ],
  },
  {
    id: "ley-388-1997",
    code: "Ley 388 de 1997",
    title: "Ley de desarrollo territorial",
    type: "ley",
    scope: "nacional",
    year: 1997,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_0388_1997.html`,
    summary:
      "Marco del ordenamiento territorial y del POT. Relevante para proyectos de acuerdo y solicitudes sobre uso del suelo, espacio público y desarrollo urbano.",
    articles: [
      {
        article: "Artículo 6",
        title: "Objeto y principios del ordenamiento territorial",
        text: "Síntesis curada: el ordenamiento territorial complementa la planificación económica y social con la planificación física. Orienta el desarrollo del territorio, racionaliza las intervenciones sobre el suelo y armoniza el desarrollo urbano y rural con la protección ambiental y el interés general.",
        topics: ["ordenamiento territorial", "POT", "uso del suelo", "desarrollo urbano"],
      },
      {
        article: "Artículo 28",
        title: "Vigencia y revisión del plan de ordenamiento territorial",
        text: "Síntesis curada: el POT tiene una vigencia definida por la ley y debe revisarse y ajustarse periódicamente. La revisión exige concertación con la autoridad ambiental, consulta al Consejo Territorial de Planeación y aprobación del concejo municipal. Mientras no se adopte la revisión, rige el POT vigente.",
        topics: ["POT", "vigencia", "revisión", "concertación", "concejo municipal"],
      },
    ],
  },
  {
    id: "ley-1581-2012",
    code: "Ley 1581 de 2012",
    title: "Protección de datos personales",
    type: "ley",
    scope: "nacional",
    year: 2012,
    status: "vigente",
    entity: "Congreso de la República",
    url: `${S}/ley_1581_2012.html`,
    summary:
      "Protege los datos personales. Aplica cuando la solicitud involucra información de personas y cuando la JAL administra datos de la comunidad.",
    articles: [
      {
        article: "Artículo 14",
        title: "Consulta",
        text: "Los titulares o sus causahabientes podrán consultar la información personal del titular que repose en cualquier base de datos. La consulta se absolverá en un término máximo de diez (10) días hábiles contados a partir de la fecha de la solicitud. Cuando no sea posible atender la consulta en dicho término, se informará al interesado, expresando los motivos de la demora y señalando la fecha en que se atenderá su consulta, la cual no podrá superar cinco (5) días hábiles adicionales.",
        topics: ["datos personales", "consulta", "10 días", "titular"],
      },
      {
        article: "Artículo 15",
        title: "Reclamo",
        text: "El titular o sus causahabientes que consideren que la información contenida en una base de datos debe ser objeto de corrección, actualización o supresión, o cuando adviertan el presunto incumplimiento de un deber, podrán presentar un reclamo. La solicitud se resolverá en un término máximo de quince (15) días hábiles contados a partir del día siguiente a la fecha de su recibo, prorrogables por ocho (8) días hábiles más.",
        topics: ["datos personales", "reclamo", "15 días", "corrección", "supresión"],
      },
    ],
  },
  {
    id: "acuerdo-06-2024-popayan",
    code: "Acuerdo 06 de 2024 (Popayán)",
    title: "Plan de Desarrollo Municipal “Alianza con Popayán” 2024-2027",
    type: "plan",
    scope: "municipal",
    year: 2024,
    status: "vigente",
    entity: "Concejo Municipal de Popayán",
    url: "https://www.popayan.gov.co/SecretariasyEntidades/secPlaneacion/Documents/Documento%20PDM%20Popay%C3%A1n%202024-2027%20ultima%20version.pdf",
    summary:
      "Plan de Desarrollo adoptado por el Acuerdo 06 del 29 de mayo de 2024. Organiza la inversión municipal en cinco líneas estratégicas y es la referencia para conectar una solicitud con metas y programas concretos.",
    articles: [
      {
        article: "Artículo 1",
        title: "Adopción del Plan de Desarrollo",
        text: "Adóptese el Plan de Desarrollo 2024-2027 “Alianza con Popayán” para el municipio de Popayán, Cauca, durante el período 2024-2027, con su parte estratégica, plan de inversiones y mecanismos de seguimiento.",
        topics: ["plan de desarrollo", "Popayán", "inversión", "metas", "2024-2027"],
      },
      {
        article: "Parte estratégica",
        title: "Cinco líneas estratégicas",
        text: "El Plan de Desarrollo “Alianza con Popayán” se estructura en cinco líneas estratégicas: 1. Gobernanza y Gobernabilidad. 2. Popayán Justa, Incluyente, Equitativa y en paz. 3. Popayán conectada e integrada. 4. Popayán habitable y sostenible. 5. Popayán Competitiva. Cada línea contiene programas, subprogramas, metas e indicadores de resultado.",
        topics: ["líneas estratégicas", "gobernanza", "inclusión", "conectividad", "sostenibilidad", "competitividad"],
      },
      {
        article: "Seguimiento",
        title: "Seguimiento y evaluación",
        text: "Síntesis curada: el plan define mecanismos de seguimiento y evaluación a cargo de la Secretaría de Planeación y del Consejo Territorial de Planeación, con reportes periódicos al Concejo Municipal. Los ediles pueden usar estos reportes para ejercer control político y solicitar información sobre avance de metas.",
        topics: ["seguimiento", "evaluación", "control político", "Concejo", "Planeación"],
      },
    ],
  },
  {
    id: "acuerdo-06-2002-popayan",
    code: "Acuerdo 06 de 2002 (Popayán)",
    title: "Plan de Ordenamiento Territorial de Popayán",
    type: "acuerdo",
    scope: "municipal",
    year: 2002,
    status: "modificado",
    entity: "Concejo Municipal de Popayán",
    url: "https://www.popayan.gov.co/NuestraAlcaldia/PublishingImages/Paginas/Plan-de-ordenamiento-territorial/acuerdo_06_2002_normas_POT.pdf",
    summary:
      "POT adoptado por el Acuerdo 06 de 2002. Está en proceso de revisión y actualización según el PDM 2024-2027. Mientras se adopte la revisión, sus normas de uso del suelo siguen siendo la referencia vigente.",
    articles: [
      {
        article: "Artículo 1",
        title: "Adopción del Plan de Ordenamiento Territorial",
        text: "Adóptase para el municipio de Popayán el Plan de Ordenamiento Territorial, con las normas urbanísticas y los instrumentos de gestión que regulan el uso, la ocupación y la transformación del suelo urbano y rural.",
        topics: ["POT", "uso del suelo", "urbanismo", "Popayán"],
      },
      {
        article: "Vigencia y revisión",
        title: "Actualización en curso",
        text: "Síntesis curada: el POT de Popayán fue adoptado en 2002 y se encuentra en proceso de revisión y actualización. El PDM 2024-2027 incluye como meta la implementación del POT actualizado. Cualquier solicitud o proyecto de acuerdo sobre uso del suelo debe verificar el estado de la revisión y las normas que estén vigentes al momento de la radicación.",
        topics: ["POT", "revisión", "vigencia", "actualización", "PDM"],
      },
    ],
  },
];

export const CORPUS_STATS = {
  norms: CORPUS.length,
  articles: CORPUS.reduce((sum, norm) => sum + norm.articles.length, 0),
};

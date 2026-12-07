import { searchArticles } from "@/lib/db";
import { callLLM, llmMode } from "@/lib/ai/provider";
import type {
  CaseProfile,
  ChatMessage,
  Citation,
  DocType,
  Plan,
} from "@/lib/types";
import { DOC_TYPE_LABELS } from "@/lib/types";
import { normalize, truncate } from "@/lib/utils";

const TYPE_QUERY: Record<DocType, string> = {
  peticion:
    "derecho de petición términos respuesta quince días requisitos contenido autoridad competente",
  informacion:
    "solicitud de información documentos copias acceso información pública diez días respuesta",
  control:
    "control político JAL funciones proposición citación debate audiencia pública plan de desarrollo",
  proyecto:
    "proyecto de acuerdo resolución JAL funciones competencia iniciativa normativa presupuesto",
  seguimiento:
    "términos silencio administrativo respuesta vencimiento prórroga derecho de petición",
};

const TYPE_NORMS: Record<DocType, string[]> = {
  peticion: [
    "constitucion-1991",
    "ley-1755-2015",
    "ley-1437-2011",
    "ley-136-1994",
    "ley-142-1994",
    "ley-1712-2014",
  ],
  informacion: [
    "ley-1712-2014",
    "ley-1755-2015",
    "ley-1437-2011",
    "constitucion-1991",
    "ley-1581-2012",
  ],
  control: [
    "constitucion-1991",
    "ley-136-1994",
    "ley-1757-2015",
    "ley-850-2003",
    "acuerdo-06-2024-popayan",
  ],
  proyecto: [
    "constitucion-1991",
    "ley-136-1994",
    "ley-388-1997",
    "acuerdo-06-2024-popayan",
    "acuerdo-06-2002-popayan",
  ],
  seguimiento: [
    "ley-1437-2011",
    "ley-1755-2015",
    "ley-142-1994",
    "constitucion-1991",
  ],
};

const DEADLINE: Record<DocType, { days: number; label: string; basis: string }> = {
  peticion: {
    days: 15,
    label: "15 días hábiles",
    basis: "Ley 1755 de 2015, art. 14 (regla general).",
  },
  informacion: {
    days: 10,
    label: "10 días hábiles",
    basis: "Ley 1755 de 2015, art. 14.1 y Ley 1712 de 2014, arts. 25-26.",
  },
  control: {
    days: 0,
    label: "Según reglamento interno",
    basis: "Ley 136 de 1994, arts. 131-132. No aplica el término del derecho de petición.",
  },
  proyecto: {
    days: 0,
    label: "Según trámite corporativo",
    basis: "Ley 136 de 1994, arts. 120 y 131; reglamento interno de la JAL.",
  },
  seguimiento: {
    days: 15,
    label: "15 días hábiles",
    basis: "Ley 1755 de 2015, art. 14 y CPACA, arts. 83 y siguientes.",
  },
};

const SERVICE_ENTITY =
  "Empresa de Acueducto y Alcantarillado de Popayán S.A. E.S.P.";

function detectType(text: string, fallback?: DocType): DocType {
  const lower = normalize(text);
  if (/(proyecto de acuerdo|proyecto de resolucion|iniciativa normativa)/.test(lower)) {
    return "proyecto";
  }
  if (/(proposicion|citacion|citar al|cite al|invitar al|debate|control politico|mocion|interpelacion|audiencia publica)/.test(lower)) {
    return "control";
  }
  // Insistencia o seguimiento: ya existe una petición previa sin respuesta.
  if (
    /(seguimiento|silencio administrativo|ya radique|radique|sin respuesta|no ha respondido|no han respondido|no contestan|no contesta|no responde|no han dado respuesta|meses sin|vencimiento|vencio el termino|incumplimiento del termino)/.test(
      lower,
    )
  ) {
    return "seguimiento";
  }
  if (
    /(solicitud de informacion|solicito informacion|solicito copia|solicito documentos|copias|documentos publicos|expediente|contrato|presupuesto|acceso a la informacion)/.test(
      lower,
    )
  ) {
    return "informacion";
  }
  return fallback ?? "peticion";
}

function detectEntity(text: string, type: DocType) {
  const lower = normalize(text);
  if (type === "control") {
    return { entity: "Junta Administradora Local de Popayán", explicit: true };
  }
  if (type === "proyecto") {
    const toCouncil = !/(resolucion|junta administradora local|\bjal\b)/.test(lower);
    return {
      entity: toCouncil
        ? "Concejo Municipal de Popayán"
        : "Junta Administradora Local de Popayán",
      explicit: true,
    };
  }
  if (/(acueducto|alcantarillado|agua potable|aseo|servicios publicos|emsa|empresa de servicios)/.test(lower)) {
    return { entity: SERVICE_ENTITY, explicit: true };
  }
  if (/concejo/.test(lower)) {
    return { entity: "Concejo Municipal de Popayán", explicit: true };
  }
  if (/(gobernacion|departamento del cauca)/.test(lower)) {
    return { entity: "Gobernación del Cauca", explicit: true };
  }
  if (/personeria/.test(lower)) {
    return { entity: "Personería Municipal de Popayán", explicit: true };
  }
  if (/contraloria/.test(lower)) {
    return { entity: "Contraloría Municipal de Popayán", explicit: true };
  }
  if (/(secretaria de infraestructura|infraestructura|obras publicas)/.test(lower)) {
    return { entity: "Secretaría de Infraestructura Municipal de Popayán", explicit: true };
  }
  if (/(secretaria de planeacion|planeacion municipal)/.test(lower)) {
    return { entity: "Secretaría de Planeación Municipal de Popayán", explicit: true };
  }
  if (/(secretaria de salud|salud municipal)/.test(lower)) {
    return { entity: "Secretaría de Salud Municipal de Popayán", explicit: true };
  }
  if (/(secretaria de educacion|educacion municipal)/.test(lower)) {
    return { entity: "Secretaría de Educación Municipal de Popayán", explicit: true };
  }
  if (/(alcaldia|municipio de popayan)/.test(lower)) {
    return { entity: "Alcaldía Municipal de Popayán", explicit: true };
  }
  return {
    entity: "Alcaldía Municipal de Popayán",
    explicit: false,
  };
}

function detectEvidence(text: string) {
  const lower = normalize(text);
  const evidence: string[] = [];
  if (/(foto|imagen|video|registro visual)/.test(lower)) {
    evidence.push("Registro fotográfico o audiovisual del estado actual.");
  }
  if (/(oficio|radicado|solicitud anterior|derecho de peticion anterior|respuesta anterior)/.test(lower)) {
    evidence.push("Copias de oficios, radicados y respuestas previas.");
  }
  if (/(firma|testimonio|acta|comunidad|vecinos)/.test(lower)) {
    evidence.push("Acta, firmas o relación de testimonios de la comunidad.");
  }
  if (/(contrato|licitacion|convenio|orden de servicio)/.test(lower)) {
    evidence.push("Copia o referencia del contrato, convenio u orden de servicio.");
  }
  if (/(presupuesto|cdp|rp|ejecucion presupuestal|partida)/.test(lower)) {
    evidence.push("Reporte presupuestal o certificado de disponibilidad, si existe.");
  }
  return { evidence, explicit: evidence.length > 0 };
}

function detectOfficial(text: string) {
  const lower = normalize(text);
  const roles: [RegExp, string][] = [
    [
      /secretari[ao] de infraestructura|secretari[ao] de obras/,
      "Secretario de Infraestructura",
    ],
    [/secretari[ao] de planeacion/, "Secretario de Planeación"],
    [/secretari[ao] de salud/, "Secretario de Salud"],
    [/secretari[ao] de educacion/, "Secretario de Educación"],
    [/secretari[ao] de hacienda/, "Secretario de Hacienda"],
    [/secretari[ao] de gobierno/, "Secretario de Gobierno"],
    [
      /gerente.*(acueducto|alcantarillado|emsa|servicios publicos)/,
      "Gerente de la empresa de servicios públicos",
    ],
    [/alcalde|alcaldesa/, "Alcalde Municipal"],
  ];
  for (const [pattern, label] of roles) {
    if (pattern.test(lower)) return label;
  }
  return null;
}

function buildRequests(type: DocType, official?: string | null) {
  switch (type) {
    case "informacion":
      return [
        "Que se entregue copia de los documentos solicitados, en el formato y por el medio indicado.",
        "Que se informe la dependencia responsable, el estado del trámite y la fecha de creación de la información.",
        "Que se indique si existe reserva legal y, en caso afirmativo, la norma que la establece.",
      ];
    case "control":
      return [
        `Que se cite al ${official ?? "funcionario competente"} para que informe sobre el asunto ante la JAL.`,
        "Que se remita el informe solicitado con los soportes documentales y presupuestales.",
        "Que se incluya el debate en el orden del día de la próxima sesión.",
      ];
    case "proyecto":
      return [
        "Que se tramite la iniciativa ante la corporación competente.",
        "Que se estudie la viabilidad jurídica, técnica y presupuestal de la propuesta.",
        "Que se incorpore al plan de inversiones o al instrumento de planeación correspondiente, si aplica.",
      ];
    case "seguimiento":
      return [
        "Que se informe el estado actual del trámite y la fecha de la última actuación.",
        "Que se notifique la decisión adoptada o se certifique el silencio administrativo, si ya venció el término.",
        "Que se remita copia de la respuesta y de los soportes a la JAL para su seguimiento.",
      ];
    default:
      return [
        "Que se dé respuesta de fondo, clara y oportuna a la presente petición.",
        "Que se adelanten las gestiones necesarias para resolver la situación descrita.",
        "Que se informe el estado actual, las acciones previstas y las fechas de ejecución.",
      ];
  }
}

function buildObjective(type: DocType) {
  switch (type) {
    case "informacion":
      return "Obtener la información o los documentos solicitados, con identificación de la dependencia responsable y del estado del trámite.";
    case "control":
      return "Ejercer control político sobre el asunto y obtener información oficial suficiente para el debate en la JAL.";
    case "proyecto":
      return "Presentar una iniciativa normativa que atienda el asunto y sea viable jurídica y presupuestalmente.";
    case "seguimiento":
      return "Verificar el cumplimiento del término y definir el siguiente paso jurídico o político.";
    default:
      return "Obtener una respuesta de fondo y una solución concreta a la situación descrita.";
  }
}

function buildSteps(type: DocType) {
  return [
    {
      title: "1. Diagnosticar",
      detail: "Definir el problema, los hechos y el resultado que se busca.",
    },
    {
      title: "2. Verificar competencia",
      detail: "Confirmar la entidad o corporación que puede resolver la solicitud.",
    },
    {
      title: "3. Fundamentar",
      detail: "Seleccionar las normas vigentes y los artículos aplicables.",
    },
    {
      title: "4. Redactar",
      detail: "Construir el documento con hechos, fundamentos, peticiones y anexos.",
    },
    {
      title: "5. Radicar",
      detail:
        type === "control" || type === "proyecto"
          ? "Presentar ante la JAL o el concejo según el reglamento."
          : "Radicar ante la entidad y conservar el número de radicado.",
    },
    {
      title: "6. Seguir",
      detail:
        type === "control" || type === "proyecto"
          ? "Hacer seguimiento en la sesión y documentar la decisión."
          : "Controlar el término y, si vence, evaluar insistencia, tutela o control político.",
    },
  ];
}

function buildRisks(type: DocType, entity: string, text: string) {
  const risks: string[] = [];
  if (entity.includes("Acueducto") || /servicios publicos/.test(normalize(text))) {
    risks.push(
      "Al tratarse de una empresa de servicios públicos, aplica el término especial de 15 días hábiles de la Ley 142 de 1994 y el silencio administrativo positivo.",
    );
  }
  if (type === "informacion") {
    risks.push(
      "Verifique que la información no esté sujeta a reserva legal; si lo está, la entidad debe invocar la norma específica.",
    );
  }
  if (type === "control") {
    risks.push(
      "El control político no reemplaza el derecho de petición. Revise el reglamento interno de la JAL para el trámite de proposiciones y citaciones.",
    );
  }
  if (type === "proyecto") {
    risks.push(
      "La iniciativa debe respetar la competencia de la JAL y del concejo, y contar con concepto de viabilidad jurídica y presupuestal.",
    );
  }
  risks.push(
    "Este es un borrador asistido: la revisión jurídica y la firma del edil son obligatorias antes de radicar.",
  );
  return risks;
}

function buildMissing(
  explicitEntity: boolean,
  entity: string,
  evidenceExplicit: boolean,
  dateMention: boolean,
  concreteAsk: boolean,
  type: DocType,
  text: string,
) {
  const missing: string[] = [];
  if (!explicitEntity) {
    missing.push(`Confirme la entidad destinataria: ${entity}.`);
  }
  if (!concreteAsk) {
    missing.push("¿Qué resultado concreto busca con la solicitud?");
  }
  if (!evidenceExplicit) {
    missing.push("¿Qué pruebas o documentos puede aportar?");
  }
  if (!dateMention) {
    missing.push("¿Desde cuándo ocurre la situación?");
  }
  if (type === "control" && !/(funcionario|secretario|alcalde|director)/.test(normalize(text))) {
    missing.push("¿A qué funcionario o dependencia debe citarse?");
  }
  return missing.slice(0, 3);
}

function looksLikeProse(text: string) {
  const compact = text.replace(/\s+/g, " ").trim();
  if (compact.length < 280) return false;
  const letters = (compact.match(/[a-záéíóúñü]/gi) ?? []).length;
  const digits = (compact.match(/\d/g) ?? []).length;
  if (letters / compact.length < 0.68) return false;
  if (digits / compact.length > 0.08) return false;
  return true;
}

function pickCitations(query: string, type: DocType, userId?: string) {
  const primary = searchArticles(`${query} ${TYPE_QUERY[type]}`, 24, userId);
  const byType = searchArticles(TYPE_QUERY[type], 12, userId);
  const general = searchArticles(
    "derecho de petición requisitos términos autoridad competente respuesta",
    8,
    userId,
  );
  const personal = [...primary, ...byType, ...general]
    .filter((citation) => citation.isPersonal)
    .slice(0, 2);
  const seen = new Set<string>();
  const curated: Citation[] = [];
  const fragments: Citation[] = [];
  for (const citation of [...primary, ...byType, ...general]) {
    if (seen.has(citation.id)) continue;
    seen.add(citation.id);
    if (citation.article.startsWith("Fragmento")) {
      if (looksLikeProse(citation.text)) fragments.push(citation);
    } else {
      curated.push(citation);
    }
    if (curated.length >= 6) break;
  }
  // Las citas del plan jurídico se apoyan en artículos curados y verificables.
  // Los fragmentos del PDM solo se usan si no hay ninguna norma curada aplicable.
  const base = curated.length > 0 ? curated : fragments.slice(0, 2);
  const allowed = new Set(TYPE_NORMS[type]);
  const relevant = base.filter(
    (citation) =>
      (citation.isPersonal || allowed.has(citation.normId)) &&
      (type === "control" ||
        type === "proyecto" ||
        !/juntas administradoras locales/i.test(citation.articleTitle)),
  );
  const candidates = [
    ...personal,
    ...(relevant.length >= 3 ? relevant : base),
  ];
  const unique: Citation[] = [];
  const seenText = new Set<string>();
  for (const citation of candidates) {
    const key = normalize(citation.text).slice(0, 140);
    if (seenText.has(key)) continue;
    seenText.add(key);
    unique.push(citation);
  }
  return unique.slice(0, 6);
}

export type Analysis = {
  plan: Plan;
  profile: CaseProfile;
  citations: Citation[];
  ready: boolean;
  mode: "ia" | "demo";
  message?: string;
};

function introMessage() {
  return [
    "Hola, soy **EdilAsiste**, su asistente jurídico para el piloto de Popayán.",
    "",
    "Cuénteme qué situación quiere atender. Yo le ayudaré a:",
    "- identificar la ruta jurídica correcta (petición, información, control político o proyecto normativo);",
    "- verificar la entidad competente;",
    "- citar las normas vigentes que la respaldan;",
    "- preparar el plan y el borrador del documento;",
    "- calcular el término y hacer seguimiento.",
    "",
    "Puede empezar con algo como: *«En la comuna 5 llevamos meses sin respuesta sobre el estado del alcantarillado»*.",
  ].join("\n");
}

function deterministicAnalysis(
  messages: ChatMessage[],
  profile: CaseProfile,
  userId?: string,
): Analysis {
  const userMessages = messages.filter((m) => m.role === "user").map((m) => m.content.trim());
  const all = userMessages.join("\n");
  const last = userMessages[userMessages.length - 1] ?? "";
  const lower = normalize(all);
  const isGreeting =
    userMessages.length <= 1 &&
    (all.length < 18 || /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey)$/.test(normalize(all)));

  if (!all || isGreeting) {
    const entity = "Alcaldía Municipal de Popayán";
    const type = profile.type ?? "peticion";
    const citations = pickCitations("derecho de petición", type, userId);
    const plan: Plan = {
      type,
      typeLabel: DOC_TYPE_LABELS[type],
      entity,
      objective: buildObjective(type),
      summary:
        "Describa la situación, la entidad involucrada y el resultado que busca. Con esos datos el agente arma el plan.",
      legalBasis: citations,
      requests: buildRequests(type),
      evidence: ["Relación de documentos y soportes disponibles."],
      risks: buildRisks(type, entity, ""),
      missing: ["Describa la situación con el mayor detalle posible."],
      deadlineDays: DEADLINE[type].days,
      deadlineLabel: DEADLINE[type].label,
      deadlineBasis: DEADLINE[type].basis,
      readiness: 5,
      steps: buildSteps(type),
    };
    return {
      plan,
      profile: { ...profile, type, entity, readiness: 5, missing: plan.missing },
      citations,
      ready: false,
      mode: "demo",
    };
  }

  const type = detectType(last || all, profile.type);
  const { entity, explicit: explicitEntity } = detectEntity(all, type);
  const { evidence, explicit: evidenceExplicit } = detectEvidence(all);
  const concreteAsk =
    /(solicito|pido|requiero|necesito|exijo|que se|para que|arreglo|reparacion|respuesta|copia|informe|entrega|construccion|mantenimiento|intervencion)/.test(
      lower,
    );
  const dateMention =
    /(desde|hace|el dia|en el mes|20\d{2}|\d{1,2}\s*(de|del)\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre))/.test(
      lower,
    );
  const substantive = userMessages.find((message) => message.length > 25) ?? last;
  const topic = truncate(substantive.replace(/\s+/g, " "), 170);
  const objective = buildObjective(type);
  const requests = buildRequests(type, detectOfficial(all));
  const risks = buildRisks(type, entity, all);
  const missing = buildMissing(
    explicitEntity,
    entity,
    evidenceExplicit,
    dateMention,
    concreteAsk,
    type,
    all,
  );

  let readiness = 15;
  if (explicitEntity) readiness += 20;
  if (topic.length > 30) readiness += 15;
  if (evidenceExplicit) readiness += 15;
  if (concreteAsk) readiness += 20;
  if (dateMention) readiness += 10;
  if (userMessages.length >= 2) readiness += 5;
  readiness = Math.min(100, readiness);

  const wantsDraft = /(genera|generar|crea|crear|borrador|listo|ya|redacta|redactar)/.test(
    normalize(last),
  );
  const ready =
    readiness >= 75 ||
    (readiness >= 60 && userMessages.length >= 2) ||
    (wantsDraft && readiness >= 45);

  const citations = pickCitations(
    `${all} ${entity.includes("Acueducto") ? "servicios públicos Ley 142 término" : ""}`,
    type,
    userId,
  );
  const plan: Plan = {
    type,
    typeLabel: DOC_TYPE_LABELS[type],
    entity,
    objective,
    summary: topic,
    legalBasis: citations,
    requests,
    evidence:
      evidence.length > 0
        ? evidence
        : ["Relación de documentos y soportes disponibles (fotos, oficios, radicados)."],
    risks,
    missing: ready ? missing.slice(0, 1) : missing,
    deadlineDays: DEADLINE[type].days,
    deadlineLabel: DEADLINE[type].label,
    deadlineBasis: DEADLINE[type].basis,
    readiness,
    steps: buildSteps(type),
  };

  const lines: string[] = [];
  lines.push(
    `Entendí que usted plantea lo siguiente: **${truncate(topic, 150)}**.`,
  );
  lines.push("");
  lines.push(`**Ruta recomendada:** ${plan.typeLabel} ante **${entity}**.`);
  if (!explicitEntity) {
    lines.push(
      "> La entidad es una propuesta inicial. Confírmela o indíqueme otra para ajustar el plan.",
    );
  }
  lines.push("");
  lines.push("**Fundamento principal**");
  for (const citation of citations.slice(0, 3)) {
    lines.push(
      `- ${citation.normCode}, ${citation.article}: ${truncate(citation.text, 170)}`,
    );
  }
  lines.push("");
  lines.push("**Qué incluiría el documento**");
  for (const request of requests.slice(0, 3)) {
    lines.push(`- ${request}`);
  }
  lines.push("");
  if (missing.length > 0 && !ready) {
    lines.push("**Para cerrar el plan necesito confirmar**");
    for (const item of missing) lines.push(`- ${item}`);
    lines.push("");
    lines.push(
      "Responda esos puntos en un solo mensaje y le entregaré el plan completo y el borrador.",
    );
  } else {
    lines.push(
      "**Ya tengo lo suficiente para el borrador.** Revise el plan de la derecha y pulse **Crear expediente y borrador**.",
    );
  }

  return {
    plan,
    profile: {
      ...profile,
      type,
      entity,
      topic,
      objective,
      requests,
      evidence: plan.evidence,
      missing: plan.missing,
      readiness,
    },
    citations,
    ready,
    mode: "demo",
  };
}

function parseJsonObject(raw: string): Record<string, unknown> | null {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

async function llmAnalysis(
  messages: ChatMessage[],
  profile: CaseProfile,
  base: Analysis,
): Promise<Analysis> {
  const context = base.citations
    .map(
      (citation, index) =>
        `[${index + 1}] ${citation.normCode}, ${citation.article} — ${citation.articleTitle}\n${citation.text}\nFuente: ${citation.url}`,
    )
    .join("\n\n");

  const system = [
    "Eres EdilAsiste, asistente jurídico para ediles de Popayán, Colombia.",
    "Tu función es ayudar a planificar solicitudes legales, no reemplazar la asesoría de un abogado.",
    "Reglas obligatorias:",
    "1. Usa únicamente las fuentes del CONTEXTO NORMATIVO para afirmar normas o artículos.",
    "2. Si el contexto no alcanza, dilo y pide revisión jurídica; nunca inventes una norma.",
    "3. Distingue entre derecho de petición, solicitud de información, control político y proyecto normativo.",
    "4. Verifica la competencia de la entidad y advierte si parece incorrecta.",
    "5. Responde en español claro, con viñetas breves y tono respetuoso.",
    "6. Devuelve SOLO un objeto JSON válido, sin markdown alrededor.",
    "Esquema:",
    '{"message":"respuesta conversacional","type":"peticion|informacion|control|proyecto|seguimiento","entity":"entidad destinataria","objective":"objetivo","summary":"resumen del caso","requests":["..."],"evidence":["..."],"missing":["..."],"risks":["..."],"readiness":0}',
  ].join("\n");

  const user = [
    "CONTEXTO NORMATIVO:",
    context,
    "",
    "CONVERSACIÓN:",
    messages
      .map((message) => `${message.role === "user" ? "EDIL" : "ASISTENTE"}: ${message.content}`)
      .join("\n"),
    "",
    `PERFIL ACTUAL: ${JSON.stringify(profile)}`,
    "",
    "Genera la siguiente respuesta del asistente y actualiza el plan. La readiness debe reflejar cuánta información falta (100 = listo para borrador).",
  ].join("\n");

  const result = await callLLM(system, user);
  if (!result.text) return { ...base, mode: "demo" };

  const parsed = parseJsonObject(result.text);
  if (!parsed) return { ...base, mode: "demo" };

  const type = (["peticion", "informacion", "control", "proyecto", "seguimiento"] as DocType[]).includes(
    parsed.type as DocType,
  )
    ? (parsed.type as DocType)
    : base.plan.type;

  const requests = asStringArray(parsed.requests);
  const evidence = asStringArray(parsed.evidence);
  const missing = asStringArray(parsed.missing);
  const risks = asStringArray(parsed.risks);
  const readiness =
    typeof parsed.readiness === "number" ? Math.max(0, Math.min(100, parsed.readiness)) : base.plan.readiness;
  const message = typeof parsed.message === "string" ? parsed.message : "";

  const plan: Plan = {
    ...base.plan,
    type,
    typeLabel: DOC_TYPE_LABELS[type],
    entity: typeof parsed.entity === "string" ? parsed.entity : base.plan.entity,
    objective: typeof parsed.objective === "string" ? parsed.objective : base.plan.objective,
    summary: typeof parsed.summary === "string" ? parsed.summary : base.plan.summary,
    requests: requests.length ? requests : base.plan.requests,
    evidence: evidence.length ? evidence : base.plan.evidence,
    risks: risks.length ? risks : base.plan.risks,
    missing: missing.length ? missing : base.plan.missing,
    readiness,
    deadlineDays: DEADLINE[type].days,
    deadlineLabel: DEADLINE[type].label,
    deadlineBasis: DEADLINE[type].basis,
    steps: buildSteps(type),
  };

  return {
    plan,
    profile: {
      ...profile,
      type,
      entity: plan.entity,
      objective: plan.objective,
      requests: plan.requests,
      evidence: plan.evidence,
      missing: plan.missing,
      readiness,
    },
    citations: base.citations,
    ready: readiness >= 65,
    mode: "ia",
    message,
  };
}

export async function runAgent(
  messages: ChatMessage[],
  profile: CaseProfile,
  userId?: string,
): Promise<{
  analysis: Analysis;
  message: string;
}> {
  const base = deterministicAnalysis(messages, profile, userId);
  if (llmMode() === "demo") {
    return {
      analysis: base,
      message:
        messages.filter((m) => m.role === "user").length === 0
          ? introMessage()
          : buildDeterministicMessage(base, messages),
    };
  }

  const enhanced = await llmAnalysis(messages, profile, base);
  if (enhanced.mode === "demo") {
    return {
      analysis: enhanced,
      message: buildDeterministicMessage(enhanced, messages),
    };
  }

  // El LLM devuelve el mensaje dentro del JSON; se recupera en llmAnalysis.
  return {
    analysis: enhanced,
    message: enhanced.message || buildDeterministicMessage(enhanced, messages),
  };
}

function buildDeterministicMessage(analysis: Analysis, messages: ChatMessage[]) {
  if (messages.filter((m) => m.role === "user").length === 0) return introMessage();
  const { plan, ready } = analysis;
  const lines: string[] = [];
  lines.push(`**Ruta recomendada:** ${plan.typeLabel} ante **${plan.entity}**.`);
  lines.push("");
  lines.push("**Fundamento principal**");
  for (const citation of plan.legalBasis.slice(0, 3)) {
    lines.push(`- ${citation.normCode}, ${citation.article}: ${truncate(citation.text, 160)}`);
  }
  lines.push("");
  lines.push("**Qué incluiría el documento**");
  for (const request of plan.requests.slice(0, 3)) lines.push(`- ${request}`);
  lines.push("");
  if (ready) {
    lines.push(
      "**Ya tengo lo suficiente para el borrador.** Revise el plan de la derecha y pulse **Crear expediente y borrador**.",
    );
  } else if (plan.missing.length > 0) {
    lines.push("**Para cerrar el plan necesito confirmar**");
    for (const item of plan.missing) lines.push(`- ${item}`);
    lines.push("");
    lines.push("Responda esos puntos y le entregaré el plan completo.");
  }
  return lines.join("\n");
}

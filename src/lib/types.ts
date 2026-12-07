export type DocType =
  | "peticion"
  | "informacion"
  | "control"
  | "proyecto"
  | "seguimiento";

export type DossierStatus =
  | "borrador"
  | "radicado"
  | "respondido"
  | "cerrado"
  | "vencido";

export type Role = "edil" | "revisor" | "admin";

export type NormSource = "suin" | "funcionpublica" | "popayan";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  municipality_id: string;
  municipality_name: string;
  department: string;
  jal: string;
  position: string;
  avatar_color: string;
};

export type Citation = {
  id: string;
  normId: string;
  normCode: string;
  normTitle: string;
  article: string;
  articleTitle: string;
  text: string;
  topics: string[];
  status: string;
  url: string;
  score: number;
  isPersonal?: boolean;
};

export type CaseProfile = {
  type?: DocType;
  entity?: string;
  topic?: string;
  objective?: string;
  requests?: string[];
  evidence?: string[];
  missing?: string[];
  readiness?: number;
  urgency?: string;
};

export type Plan = {
  type: DocType;
  typeLabel: string;
  entity: string;
  objective: string;
  summary: string;
  legalBasis: Citation[];
  requests: string[];
  evidence: string[];
  risks: string[];
  missing: string[];
  deadlineDays: number;
  deadlineLabel: string;
  deadlineBasis: string;
  readiness: number;
  steps: { title: string; detail: string }[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

export type ChatResponse = {
  message: string;
  plan: Plan;
  profile: CaseProfile;
  citations: Citation[];
  ready: boolean;
  mode: "ia" | "demo";
};

export type DocContent = {
  kind: DocType;
  title: string;
  city: string;
  date: string;
  addressee: string;
  entity: string;
  subject: string;
  intro: string;
  facts: string[];
  legalBasis: { label: string; text: string }[];
  requests: string[];
  evidence: string[];
  closing: string;
  signature: {
    name: string;
    role: string;
    jal: string;
    email: string;
  };
  disclaimer: string;
};

export type DossierRecord = {
  id: string;
  code: string;
  user_id: string;
  municipality_id: string;
  title: string;
  description: string;
  type: DocType;
  status: DossierStatus;
  entity: string;
  objective: string;
  plan_json: string;
  citations_json: string;
  deadline_days: number;
  deadline_date: string | null;
  filed_at: string | null;
  responded_at: string | null;
  created_at: string;
  updated_at: string;
};

export type DocumentRecord = {
  id: string;
  dossier_id: string;
  kind: DocType;
  title: string;
  content_json: string;
  created_at: string;
};

export type EventRecord = {
  id: string;
  dossier_id: string;
  type: string;
  title: string;
  description: string | null;
  due_date: string | null;
  created_at: string;
};

export const DOC_TYPE_LABELS: Record<DocType, string> = {
  peticion: "Derecho de petición",
  informacion: "Solicitud de información",
  control: "Control político",
  proyecto: "Proyecto de acuerdo / resolución",
  seguimiento: "Seguimiento y términos",
};

export const DOC_TYPE_DESCRIPTIONS: Record<DocType, string> = {
  peticion:
    "Solicitud formal ante una autoridad o entidad para que resuelva de fondo una situación de interés general o particular.",
  informacion:
    "Solicitud de documentos, copias o información pública amparada por la Ley 1712 de 2014 y la Ley 1755 de 2015.",
  control:
    "Proposición, citación o debate para ejercer control político sobre la administración municipal.",
  proyecto:
    "Iniciativa normativa de la JAL o del concejo: proyecto de resolución o de acuerdo municipal.",
  seguimiento:
    "Registro y control de términos, respuestas, silencio administrativo y siguientes pasos.",
};

export const DOC_SECTION_LABELS: Record<
  DocType,
  { facts: string; basis: string; requests: string }
> = {
  peticion: {
    facts: "Hechos",
    basis: "Fundamentos de derecho",
    requests: "Peticiones",
  },
  informacion: {
    facts: "Hechos y contexto",
    basis: "Fundamentos de derecho",
    requests: "Solicitud",
  },
  control: {
    facts: "Consideraciones",
    basis: "Fundamentos normativos",
    requests: "Proposición",
  },
  proyecto: {
    facts: "Considerandos",
    basis: "Fundamentos normativos",
    requests: "Articulado",
  },
  seguimiento: {
    facts: "Antecedentes",
    basis: "Fundamentos de derecho",
    requests: "Solicitud",
  },
};

export const STATUS_LABELS: Record<DossierStatus, string> = {
  borrador: "Borrador",
  radicado: "Radicado",
  respondido: "Respondido",
  cerrado: "Cerrado",
  vencido: "Vencido",
};

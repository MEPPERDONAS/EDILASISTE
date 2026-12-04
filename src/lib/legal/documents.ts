import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  PageNumber,
  Packer,
  Paragraph,
  TextRun,
} from "docx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Citation, DocContent, DocType, DossierRecord, Plan, User } from "@/lib/types";
import { DOC_SECTION_LABELS, DOC_TYPE_LABELS } from "@/lib/types";
import { formatDate, splitSentences } from "@/lib/utils";

const TITLES: Record<DocType, string> = {
  peticion: "DERECHO DE PETICIÓN",
  informacion: "SOLICITUD DE INFORMACIÓN PÚBLICA",
  control: "PROPOSICIÓN DE CONTROL POLÍTICO",
  proyecto: "PROYECTO DE RESOLUCIÓN",
  seguimiento: "SOLICITUD DE SEGUIMIENTO",
};

const SECTION_LABELS = DOC_SECTION_LABELS;

function introFor(kind: DocType) {
  switch (kind) {
    case "informacion":
      return "En ejercicio del derecho de acceso a la información pública consagrado en la Ley 1712 de 2014 y del derecho fundamental de petición regulado por la Ley 1755 de 2015, me permito solicitar respetuosamente:";
    case "control":
      return "En ejercicio de las funciones de control político de las juntas administradoras locales (Constitución Política, artículo 318; Ley 136 de 1994, artículo 131), presento la siguiente proposición:";
    case "proyecto":
      return "En ejercicio de la iniciativa normativa de las juntas administradoras locales (Ley 136 de 1994, artículos 120 y 131), presento el siguiente proyecto para estudio y aprobación:";
    case "seguimiento":
      return "En ejercicio del derecho fundamental de petición y con el fin de verificar el cumplimiento del término legal, me permito solicitar respetuosamente:";
    default:
      return "En ejercicio del derecho fundamental de petición consagrado en el artículo 23 de la Constitución Política y regulado por la Ley 1755 de 2015, me permito presentar la siguiente solicitud:";
  }
}

function closingFor(kind: DocType) {
  switch (kind) {
    case "control":
      return "Solicito que esta proposición sea incluida en el orden del día y que se me informe la fecha de la sesión en la que será discutida. Agradezco su atención.";
    case "proyecto":
      return "Solicito que el proyecto sea sometido a estudio, concepto de viabilidad y trámite reglamentario. Agradezco su atención.";
    default:
      return "Solicito que la respuesta sea de fondo, clara y oportuna, y que se notifique a la dirección electrónica indicada. Agradezco su atención.";
  }
}

export function buildDocContent(input: {
  dossier: DossierRecord;
  plan: Plan;
  citations: Citation[];
  user: User;
  municipality: string;
}): DocContent {
  const { dossier, plan, citations, user, municipality } = input;
  const kind = dossier.type;
  const facts = splitSentences(dossier.description).slice(0, 8);
  const legalBasis = citations.length
    ? citations.map((citation) => ({
        label: `${citation.normCode}, ${citation.article} — ${citation.articleTitle}`,
        text: citation.text,
      }))
    : plan.legalBasis.map((citation) => ({
        label: `${citation.normCode}, ${citation.article} — ${citation.articleTitle}`,
        text: citation.text,
      }));

  return {
    kind,
    title: TITLES[kind],
    city: municipality,
    date: formatDate(new Date().toISOString().slice(0, 10)),
    addressee: dossier.entity,
    entity: dossier.entity,
    subject: dossier.title,
    intro: introFor(kind),
    facts:
      facts.length > 0
        ? facts
        : ["La situación descrita por el edil se sustenta en los hechos y soportes que se relacionan en este documento."],
    legalBasis,
    requests: plan.requests,
    evidence: plan.evidence,
    closing: closingFor(kind),
    signature: {
      name: user.name,
      role: user.position,
      jal: user.jal,
      email: user.email,
    },
    disclaimer:
      "Documento borrador generado con asistencia de inteligencia artificial. Debe ser revisado, ajustado y firmado por el edil antes de su radicación. No constituye asesoría jurídica.",
  };
}

/* ------------------------------- DOCX ------------------------------- */

function textParagraph(text: string, opts?: { bold?: boolean; size?: number; color?: string }) {
  return new Paragraph({
    children: [
      new TextRun({
        text,
        bold: opts?.bold,
        size: opts?.size ?? 22,
        color: opts?.color,
        font: "Arial",
      }),
    ],
    spacing: { after: 120, line: 276 },
  });
}

function sectionTitle(text: string) {
  return new Paragraph({
    children: [
      new TextRun({ text, bold: true, size: 22, font: "Arial", color: "0F5132" }),
    ],
    spacing: { before: 220, after: 100 },
    border: {
      bottom: { color: "C9A227", space: 4, style: BorderStyle.SINGLE, size: 6 },
    },
  });
}

export async function generateDocx(content: DocContent) {
  const labels = SECTION_LABELS[content.kind];
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "JUNTA ADMINISTRADORA LOCAL",
          bold: true,
          size: 20,
          font: "Arial",
          color: "0F5132",
        }),
      ],
      spacing: { after: 40 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: `${content.city} · Colombia`,
          size: 18,
          font: "Arial",
          color: "666666",
        }),
      ],
      spacing: { after: 260 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: content.title, bold: true, size: 28, font: "Arial" }),
      ],
      spacing: { after: 80 },
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: "Documento borrador para revisión y firma",
          italics: true,
          size: 18,
          font: "Arial",
          color: "777777",
        }),
      ],
      spacing: { after: 320 },
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [
        new TextRun({ text: `${content.city}, ${content.date}`, size: 20, font: "Arial" }),
      ],
      spacing: { after: 240 },
    }),
    textParagraph("Señores", { bold: true }),
    textParagraph(content.addressee, { bold: true }),
    textParagraph("Ciudad"),
    new Paragraph({
      children: [
        new TextRun({ text: "Asunto: ", bold: true, size: 22, font: "Arial" }),
        new TextRun({ text: content.subject, size: 22, font: "Arial" }),
      ],
      spacing: { before: 180, after: 240 },
    }),
    textParagraph("Respetados señores:"),
    textParagraph(content.intro),
    sectionTitle(labels.facts.toUpperCase()),
    ...content.facts.map(
      (fact, index) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${index + 1}. `, bold: true, size: 22, font: "Arial" }),
            new TextRun({ text: fact, size: 22, font: "Arial" }),
          ],
          spacing: { after: 100, line: 276 },
        }),
    ),
    sectionTitle(labels.basis.toUpperCase()),
    ...content.legalBasis.map(
      (basis) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${basis.label}. `, bold: true, size: 21, font: "Arial" }),
            new TextRun({ text: basis.text, size: 21, font: "Arial" }),
          ],
          spacing: { after: 120, line: 268 },
        }),
    ),
    sectionTitle(labels.requests.toUpperCase()),
    ...content.requests.map(
      (request, index) =>
        new Paragraph({
          children: [
            new TextRun({ text: `${index + 1}. `, bold: true, size: 22, font: "Arial" }),
            new TextRun({ text: request, size: 22, font: "Arial" }),
          ],
          spacing: { after: 100, line: 276 },
        }),
    ),
    sectionTitle("ANEXOS"),
    ...content.evidence.map(
      (item) =>
        new Paragraph({
          children: [new TextRun({ text: `• ${item}`, size: 21, font: "Arial" })],
          spacing: { after: 80, line: 268 },
        }),
    ),
    new Paragraph({ children: [], spacing: { before: 200 } }),
    textParagraph(content.closing),
    new Paragraph({ children: [], spacing: { before: 420 } }),
    new Paragraph({
      children: [new TextRun({ text: "____________________________", size: 22, font: "Arial" })],
    }),
    textParagraph(content.signature.name, { bold: true }),
    textParagraph(content.signature.role),
    textParagraph(content.signature.jal),
    textParagraph(content.signature.email),
    new Paragraph({ children: [], spacing: { before: 240 } }),
    new Paragraph({
      children: [
        new TextRun({
          text: content.disclaimer,
          italics: true,
          size: 16,
          color: "777777",
          font: "Arial",
        }),
      ],
      spacing: { before: 160 },
      border: {
        top: { color: "DDDDDD", space: 6, style: BorderStyle.SINGLE, size: 4 },
      },
    }),
  ];

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Arial", size: 22 },
          paragraph: { spacing: { line: 276 } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1000, right: 1000, bottom: 1000, left: 1100 },
          },
        },
        headers: {
          default: new Header({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: "EdilAsiste · Borrador de trabajo",
                    size: 16,
                    color: "999999",
                    font: "Arial",
                  }),
                ],
              }),
            ],
          }),
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({ text: "Página ", size: 16, color: "999999", font: "Arial" }),
                  new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "999999", font: "Arial" }),
                  new TextRun({ text: " de ", size: 16, color: "999999", font: "Arial" }),
                  new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 16, color: "999999", font: "Arial" }),
                ],
              }),
            ],
          }),
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

/* -------------------------------- PDF -------------------------------- */

function winAnsiSafe(value: string) {
  return value
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/\u2022/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A1-\u00FF]/g, "");
}

function wrapText(text: string, font: { widthOfTextAtSize: (t: string, s: number) => number }, size: number, maxWidth: number) {
  const paragraphs = winAnsiSafe(text).split(/\n/);
  const lines: string[] = [];
  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    if (!words.length) lines.push("");
  }
  return lines;
}

export async function generatePdf(content: DocContent) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const italic = await pdf.embedFont(StandardFonts.HelveticaOblique);

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const margin = 56;
  const maxWidth = pageWidth - margin * 2;
  const green = rgb(0.059, 0.318, 0.196);
  const gold = rgb(0.788, 0.635, 0.153);
  const gray = rgb(0.45, 0.45, 0.45);
  const black = rgb(0.1, 0.1, 0.1);

  let page = pdf.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const newPage = () => {
    page = pdf.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };

  const ensure = (needed: number) => {
    if (y - needed < margin + 30) newPage();
  };

  const write = (
    text: string,
    opts?: { size?: number; bold?: boolean; italic?: boolean; color?: typeof black; indent?: number; align?: "left" | "center" | "right"; gap?: number },
  ) => {
    const size = opts?.size ?? 10.5;
    const usedFont = opts?.bold ? bold : opts?.italic ? italic : font;
    const lines = wrapText(text, usedFont, size, maxWidth - (opts?.indent ?? 0));
    for (const line of lines) {
      ensure(size + 4);
      const width = usedFont.widthOfTextAtSize(line, size);
      let x = margin + (opts?.indent ?? 0);
      if (opts?.align === "center") x = (pageWidth - width) / 2;
      if (opts?.align === "right") x = pageWidth - margin - width;
      page.drawText(line, { x, y, size, font: usedFont, color: opts?.color ?? black });
      y -= size + 4;
    }
    y -= opts?.gap ?? 4;
  };

  const rule = () => {
    ensure(12);
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.8,
      color: gold,
    });
    y -= 12;
  };

  write("JUNTA ADMINISTRADORA LOCAL", { size: 9, bold: true, color: green, align: "center", gap: 1 });
  write(`${content.city} · Colombia`, { size: 8, color: gray, align: "center", gap: 18 });
  write(content.title, { size: 15, bold: true, align: "center", gap: 4 });
  write("Documento borrador para revisión y firma", { size: 8, italic: true, color: gray, align: "center", gap: 20 });
  write(`${content.city}, ${content.date}`, { size: 9.5, align: "right", gap: 14 });

  write("Señores", { bold: true, gap: 1 });
  write(content.addressee, { bold: true, gap: 1 });
  write("Ciudad", { gap: 10 });
  write(`Asunto: ${content.subject}`, { bold: true, gap: 12 });
  write("Respetados señores:", { gap: 6 });
  write(content.intro, { gap: 10 });

  const labels = SECTION_LABELS[content.kind];
  write(labels.facts.toUpperCase(), { bold: true, color: green, size: 11, gap: 2 });
  rule();
  content.facts.forEach((fact, index) => {
    write(`${index + 1}. ${fact}`, { gap: 5 });
  });

  write(labels.basis.toUpperCase(), { bold: true, color: green, size: 11, gap: 2 });
  rule();
  content.legalBasis.forEach((basis) => {
    write(basis.label, { bold: true, size: 10, gap: 1 });
    write(basis.text, { size: 10, gap: 7 });
  });

  write(labels.requests.toUpperCase(), { bold: true, color: green, size: 11, gap: 2 });
  rule();
  content.requests.forEach((request, index) => {
    write(`${index + 1}. ${request}`, { gap: 5 });
  });

  write("ANEXOS", { bold: true, color: green, size: 11, gap: 2 });
  rule();
  content.evidence.forEach((item) => write(`- ${item}`, { size: 10, gap: 3 }));

  write("", { gap: 8 });
  write(content.closing, { gap: 30 });
  ensure(120);
  y -= 26;
  page.drawLine({
    start: { x: margin, y },
    end: { x: margin + 220, y },
    thickness: 0.8,
    color: gray,
  });
  y -= 14;
  write(content.signature.name, { bold: true, gap: 1 });
  write(content.signature.role, { size: 9.5, gap: 1 });
  write(content.signature.jal, { size: 9.5, gap: 1 });
  write(content.signature.email, { size: 9.5, gap: 12 });
  write(content.disclaimer, { size: 7.5, italic: true, color: gray, gap: 0 });

  const pages = pdf.getPages();
  pages.forEach((p, index) => {
    p.drawText(`EdilAsiste · Página ${index + 1} de ${pages.length}`, {
      x: margin,
      y: 28,
      size: 7,
      font,
      color: gray,
    });
  });

  return pdf.save();
}

export function documentFileName(content: DocContent, ext: "docx" | "pdf") {
  const slug = content.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${slug}.${ext}`;
}

export function planFromJson(raw: string): Plan {
  try {
    return JSON.parse(raw) as Plan;
  } catch {
    return {
      type: "peticion",
      typeLabel: DOC_TYPE_LABELS.peticion,
      entity: "Alcaldía Municipal de Popayán",
      objective: "",
      summary: "",
      legalBasis: [],
      requests: [],
      evidence: [],
      risks: [],
      missing: [],
      deadlineDays: 15,
      deadlineLabel: "15 días hábiles",
      deadlineBasis: "Ley 1755 de 2015, art. 14.",
      readiness: 0,
      steps: [],
    };
  }
}

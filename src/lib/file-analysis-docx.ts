import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";

export async function generateAnalysisDocx(report: string) {
  const children = report.split(/\r?\n/).flatMap((line) => {
    const heading = line.match(/^(#{1,2})\s+(.+)$/);
    if (heading) {
      return [
        new Paragraph({
          heading: heading[1].length === 1 ? HeadingLevel.TITLE : HeadingLevel.HEADING_1,
          children: [new TextRun({ text: heading[2], bold: true })],
          spacing: { before: 240, after: 120 },
        }),
      ];
    }
    if (line.startsWith("- ")) {
      return [
        new Paragraph({
          bullet: { level: 0 },
          children: [new TextRun(line.slice(2))],
          spacing: { after: 80 },
        }),
      ];
    }
    if (!line.trim()) return [];
    return [
      new Paragraph({
        children: [new TextRun(line)],
        spacing: { after: 120 },
      }),
    ];
  });

  const document = new Document({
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
            margin: { top: 1000, right: 1000, bottom: 1000, left: 1000 },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(document);
}

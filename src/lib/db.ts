import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import Database from "better-sqlite3";
import { CORPUS } from "@/lib/corpus";
import { addBusinessDays } from "@/lib/legal/deadline";
import type {
  Citation,
  DocType,
  DossierRecord,
  EventRecord,
  DocumentRecord,
  NormSource,
  User,
} from "@/lib/types";
import { normalize } from "@/lib/utils";

const DB_PATH =
  process.env.DATABASE_PATH ??
  (process.env.VERCEL === "1"
    ? path.join("/tmp", "edilasiste.db")
    : path.join(process.cwd(), "data", "edilasiste.db"));

const DB_SCHEMA_VERSION = 1;

type GlobalWithDb = typeof globalThis & {
  __edilasisteDb?: Database.Database;
  __edilasisteDbSchemaVersion?: number;
};

const globalWithDb = globalThis as GlobalWithDb;

function createSchema(db: Database.Database) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS municipalities (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      department TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL,
      municipality_id TEXT NOT NULL,
      jal TEXT NOT NULL,
      position TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS norms (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      scope TEXT NOT NULL,
      year INTEGER NOT NULL,
      status TEXT NOT NULL,
      entity TEXT NOT NULL,
      url TEXT NOT NULL,
      summary TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS norm_articles (
      id TEXT PRIMARY KEY,
      norm_id TEXT NOT NULL,
      article TEXT NOT NULL,
      title TEXT NOT NULL,
      text TEXT NOT NULL,
      topics TEXT NOT NULL,
      status TEXT NOT NULL,
      source_url TEXT,
      FOREIGN KEY (norm_id) REFERENCES norms(id)
    );

    CREATE TABLE IF NOT EXISTS personal_norms (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      source TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      scope TEXT NOT NULL,
      year INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'por verificar',
      entity TEXT NOT NULL,
      url TEXT NOT NULL,
      summary TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      UNIQUE (user_id, url, code)
    );

    CREATE TABLE IF NOT EXISTS personal_norm_articles (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      norm_id TEXT NOT NULL,
      article TEXT NOT NULL,
      title TEXT NOT NULL,
      text TEXT NOT NULL,
      topics TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'por verificar',
      source_url TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (norm_id) REFERENCES personal_norms(id),
      UNIQUE (norm_id, article)
    );

    CREATE TABLE IF NOT EXISTS dossiers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL,
      municipality_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      entity TEXT NOT NULL,
      objective TEXT NOT NULL,
      plan_json TEXT NOT NULL,
      citations_json TEXT NOT NULL,
      deadline_days INTEGER NOT NULL DEFAULT 0,
      deadline_date TEXT,
      filed_at TEXT,
      responded_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      dossier_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      citations_json TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (dossier_id) REFERENCES dossiers(id)
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      dossier_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      title TEXT NOT NULL,
      content_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (dossier_id) REFERENCES dossiers(id)
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      dossier_id TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      due_date TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (dossier_id) REFERENCES dossiers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_dossiers_user ON dossiers(user_id);
    CREATE INDEX IF NOT EXISTS idx_messages_dossier ON messages(dossier_id);
    CREATE INDEX IF NOT EXISTS idx_events_dossier ON events(dossier_id);
    CREATE INDEX IF NOT EXISTS idx_articles_norm ON norm_articles(norm_id);
    CREATE INDEX IF NOT EXISTS idx_personal_norms_user ON personal_norms(user_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_personal_articles_user ON personal_norm_articles(user_id, norm_id);
  `);
}

const DEMO_USERS = [
  {
    id: "u-ana",
    name: "RAMON | MABEL OMAR FELMAN",
    email: "ramon.felman@example.com",
    role: "edil",
    jal: "JAL Sendero",
    position: "Edil · JAL Sendero",
    color: "#0f5132",
  },
  {
    id: "u-anyelasol",
    name: "ANYELASOL",
    email: "anyelasol@example.com",
    role: "edil",
    jal: "JAL 26 El Sendero",
    position: "Edil · JAL 26 El Sendero",
    color: "#8a4b16",
  },
  {
    id: "u-jorge",
    name: "Jorge Iván Muñoz",
    email: "jorge.munoz@popayan.gov.co",
    role: "edil",
    jal: "JAL Comuna 8",
    position: "Edil · Comisión de Infraestructura",
    color: "#9a6b16",
  },
  {
    id: "u-diana",
    name: "Diana Carolina Paz",
    email: "diana.paz@popayan.gov.co",
    role: "edil",
    jal: "JAL Corregimiento de Santa Bárbara",
    position: "Edil · Comisión de Desarrollo Rural",
    color: "#1d5b79",
  },
  {
    id: "u-revisor",
    name: "Carlos Andrés Muñoz",
    email: "revision.juridica@popayan.gov.co",
    role: "revisor",
    jal: "Secretaría Jurídica",
    position: "Revisor jurídico del piloto",
    color: "#6b3f69",
  },
];

function chunkPdmText(text: string): string[] {
  const cleaned = text
    .replace(/\f/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (trimmed.length < 3) return false;
      if (/^FORMATO\s/i.test(trimmed)) return false;
      if (/^Código\s+PAC/i.test(trimmed)) return false;
      if (/PAC-F-?\d+/i.test(trimmed)) return false;
      if (/^Página\s+\d+/i.test(trimmed)) return false;
      if (/^\d{1,3}$/.test(trimmed)) return false;
      if (/^POPAY[ÁA]N\s*[*']?$/i.test(trimmed)) return false;
      if (/^PLAN DE DESARROLLO MUNICIPAL$/i.test(trimmed)) return false;
      if (/^2024\s*[-–]\s*2027$/i.test(trimmed)) return false;
      if (/^CONTENIDO$/i.test(trimmed)) return false;
      if (/\.{3,}\s*\d+$/.test(trimmed)) return false;
      if (/^(figura|tabla|mapa|gráfico|grafico|imagen)\s+\d+/i.test(trimmed)) return false;
      if (/^fuente[:.]/i.test(trimmed)) return false;
      return true;
    })
    .join("\n");

  const chunks: string[] = [];
  const size = 1400;
  const overlap = 180;
  let start = 0;
  while (start < cleaned.length && chunks.length < 900) {
    let end = Math.min(start + size, cleaned.length);
    if (end < cleaned.length) {
      const lastBreak = cleaned.lastIndexOf(". ", end);
      if (lastBreak > start + 600) end = lastBreak + 1;
    }
    const chunk = cleaned.slice(start, end).trim();
    if (chunk.length > 220) chunks.push(chunk);
    start = Math.max(end - overlap, start + 1);
  }
  return chunks;
}

function seed(db: Database.Database) {
  db.prepare(`
    UPDATE users
    SET name = ?, email = ?, jal = ?, position = ?
    WHERE id = ? AND email = ?
  `).run(
    DEMO_USERS[0].name,
    DEMO_USERS[0].email,
    DEMO_USERS[0].jal,
    DEMO_USERS[0].position,
    DEMO_USERS[0].id,
    "ana.rios@popayan.gov.co",
  );

  const count = db
    .prepare("SELECT COUNT(*) as total FROM norms")
    .get() as { total: number };
  const now = new Date().toISOString();
  if (count.total > 0) {
    const account = DEMO_USERS.find((user) => user.id === "u-anyelasol");
    if (account) {
      db.prepare(`
        INSERT OR IGNORE INTO users
          (id, name, email, role, municipality_id, jal, position, avatar_color, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        account.id,
        account.name,
        account.email,
        account.role,
        "popayan",
        account.jal,
        account.position,
        account.color,
        now,
      );
    }
    return;
  }

  const insertMunicipality = db.prepare(
    "INSERT INTO municipalities (id, name, department) VALUES (?, ?, ?)",
  );
  insertMunicipality.run("popayan", "Popayán", "Cauca");

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, role, municipality_id, jal, position, avatar_color, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const user of DEMO_USERS) {
    insertUser.run(
      user.id,
      user.name,
      user.email,
      user.role,
      "popayan",
      user.jal,
      user.position,
      user.color,
      now,
    );
  }

  const insertNorm = db.prepare(`
    INSERT INTO norms (id, code, title, type, scope, year, status, entity, url, summary, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertArticle = db.prepare(`
    INSERT INTO norm_articles (id, norm_id, article, title, text, topics, status, source_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const seedTx = db.transaction(() => {
    for (const norm of CORPUS) {
      insertNorm.run(
        norm.id,
        norm.code,
        norm.title,
        norm.type,
        norm.scope,
        norm.year,
        norm.status,
        norm.entity,
        norm.url,
        norm.summary,
        now,
      );
      for (const article of norm.articles) {
        insertArticle.run(
          `${norm.id}:${article.article}`,
          norm.id,
          article.article,
          article.title,
          article.text,
          article.topics.join(", "),
          article.status ?? norm.status,
          article.sourceUrl ?? norm.url,
        );
      }
    }

    // Ingesta del documento completo del Plan de Desarrollo de Popayán.
    const pdmPath = path.join(process.cwd(), "corpus", "text", "pdm-popayan.txt");
    if (fs.existsSync(pdmPath)) {
      const raw = fs.readFileSync(pdmPath, "utf8");
      const chunks = chunkPdmText(raw);
      chunks.forEach((chunk, index) => {
        insertArticle.run(
          `acuerdo-06-2024-popayan:pdm-${index + 1}`,
          "acuerdo-06-2024-popayan",
          `Fragmento ${index + 1}`,
          "Plan de Desarrollo “Alianza con Popayán” 2024-2027",
          chunk,
          "plan de desarrollo, Popayán, programas, metas, inversión, diagnóstico, líneas estratégicas",
          "vigente",
          "https://www.popayan.gov.co/SecretariasyEntidades/secPlaneacion/Documents/Documento%20PDM%20Popay%C3%A1n%202024-2027%20ultima%20version.pdf",
        );
      });
    }
  });

  seedTx();
}

export function getDb() {
  let db = globalWithDb.__edilasisteDb;
  if (!db) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    db = new Database(DB_PATH);
    createSchema(db);
    seed(db);
    globalWithDb.__edilasisteDb = db;
    globalWithDb.__edilasisteDbSchemaVersion = DB_SCHEMA_VERSION;
  } else if (globalWithDb.__edilasisteDbSchemaVersion !== DB_SCHEMA_VERSION) {
    createSchema(db);
    globalWithDb.__edilasisteDbSchemaVersion = DB_SCHEMA_VERSION;
  }
  return db;
}

export function getUserById(id: string): User | null {
  const row = getDb()
    .prepare(
      `SELECT u.*, m.name as municipality_name, m.department
       FROM users u JOIN municipalities m ON m.id = u.municipality_id
       WHERE u.id = ?`,
    )
    .get(id) as
    | (User & { municipality_name: string; department: string })
    | undefined;
  return row ?? null;
}

export function getUserByEmail(email: string): User | null {
  const row = getDb()
    .prepare(
      `SELECT u.*, m.name as municipality_name, m.department
       FROM users u JOIN municipalities m ON m.id = u.municipality_id
       WHERE lower(u.email) = lower(?)`,
    )
    .get(email) as User | undefined;
  return row ?? null;
}

export function listUsers(): User[] {
  return getDb()
    .prepare(
      `SELECT u.*, m.name as municipality_name, m.department
       FROM users u JOIN municipalities m ON m.id = u.municipality_id
       ORDER BY CASE u.role WHEN 'edil' THEN 0 WHEN 'revisor' THEN 1 ELSE 2 END, u.name`,
    )
    .all() as User[];
}

const STOPWORDS = new Set(
  "a al algo algun alguna algunas alguno algunos ante antes como con contra cual cuales cuando de del desde donde dos el ella ellas ellos en entre era es esa esas ese eso esos esta estas este esto estos fue ha han hasta hay la las le les lo los mas me mi mis mucho muy no nos o para pero por porque que se ser si sin sobre su sus te tiene todo todos un una unas uno unos y ya".split(
    " ",
  ),
);

export function queryTerms(query: string) {
  return normalize(query)
    .split(" ")
    .filter((term) => term.length > 2 && !STOPWORDS.has(term));
}

type ArticleRow = {
  id: string;
  norm_id: string;
  article: string;
  title: string;
  text: string;
  topics: string;
  status: string;
  source_url: string | null;
  norm_code: string;
  norm_title: string;
  norm_url: string;
  is_personal?: number;
};

function readableFragment(text: string) {
  const compact = text.replace(/\s+/g, " ").trim();
  if (compact.length < 240) return false;
  const letters = (compact.match(/[a-záéíóúñü]/gi) ?? []).length;
  const digits = (compact.match(/\d/g) ?? []).length;
  const words = compact.split(/\s+/);
  const shortWords = words.filter(
    (word) => word.replace(/[^a-záéíóúñü]/gi, "").length <= 2,
  ).length;
  return (
    letters / compact.length >= 0.62 &&
    digits / compact.length <= 0.1 &&
    shortWords / words.length <= 0.44
  );
}

export function searchArticles(
  query: string,
  limit = 6,
  userId?: string,
): Citation[] {
  const terms = queryTerms(query);
  if (!terms.length) return [];
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT a.*, n.code as norm_code, n.title as norm_title, n.url as norm_url
       FROM norm_articles a JOIN norms n ON n.id = a.norm_id`,
    )
    .all() as ArticleRow[];
  if (userId) {
    const personalRows = db
      .prepare(
        `SELECT a.*, n.code as norm_code, n.title as norm_title, n.url as norm_url,
                1 as is_personal
         FROM personal_norm_articles a
         JOIN personal_norms n ON n.id = a.norm_id
         WHERE a.user_id = ? AND n.user_id = ?`,
      )
      .all(userId, userId) as ArticleRow[];
    rows.push(...personalRows);
  }

  const scored = rows
    .map((row) => {
      const isFragment =
        row.norm_id === "acuerdo-06-2024-popayan" && row.article.startsWith("Fragmento");
      const title = normalize(`${row.article} ${row.title} ${row.topics}`);
      const body = normalize(row.text);
      let score = 0;
      for (const term of terms) {
        if (title.includes(term)) score += 7;
        if (row.topics.toLowerCase().includes(term)) score += 4;
        const occurrences = body.split(term).length - 1;
        score += Math.min(occurrences, 5) * 2;
      }
      if (isFragment) {
        // Los fragmentos del PDM son contexto de búsqueda; las citas jurídicas
        // priorizan los artículos curados y verificables. También se descartan
        // los fragmentos que son tablas o texto OCR ilegible.
        score *= 0.45;
        if (!readableFragment(row.text)) score = 0;
      } else {
        score *= 1.15;
      }
      return { row, score, isFragment };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const curated = scored.filter((item) => !item.isFragment);
  const fragments = scored.filter((item) => item.isFragment).slice(0, 6);
  const selected = [...curated, ...fragments]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return selected.map(({ row, score }) => ({
    id: row.id,
    normId: row.norm_id,
    normCode: row.norm_code,
    normTitle: row.norm_title,
    article: row.article,
    articleTitle: row.title,
    text: row.text,
    topics: row.topics.split(",").map((topic) => topic.trim()),
    status: row.status,
    url: row.source_url ?? row.norm_url,
    score: Math.round(score * 10) / 10,
    ...(row.is_personal ? { isPersonal: true } : {}),
  }));
}

export function listNorms() {
  return getDb()
    .prepare(
      `SELECT n.*, COUNT(a.id) as article_count
       FROM norms n LEFT JOIN norm_articles a ON a.norm_id = n.id
       GROUP BY n.id ORDER BY n.scope, n.year DESC`,
    )
    .all() as (Record<string, unknown> & { article_count: number })[];
}

export function listNormsWithArticles(
  scope?: "nacional" | "municipal",
  userId?: string,
) {
  const db = getDb();
  const publicNorms = (
    scope
      ? db
          .prepare("SELECT * FROM norms WHERE scope = ? ORDER BY year DESC, code")
          .all(scope)
      : db.prepare("SELECT * FROM norms ORDER BY scope, year DESC, code").all()
  ) as {
    id: string;
    code: string;
    title: string;
    type: string;
    scope: string;
    year: number;
    status: string;
    entity: string;
    url: string;
    summary: string;
    updated_at: string;
  }[];
  const taggedPublicNorms = publicNorms.map((norm) => ({
    ...norm,
    isPersonal: false,
  }));
  const personalNorms = userId
    ? (db
        .prepare(
          `SELECT id, code, title, type, scope, year, status, entity, url, summary,
                  created_at AS updated_at
           FROM personal_norms
           WHERE user_id = ? ${scope ? "AND scope = ?" : ""}
           ORDER BY created_at DESC, title, code`,
        )
        .all(...(scope ? [userId, scope] : [userId])) as {
        id: string;
        code: string;
        title: string;
        type: string;
        scope: string;
        year: number;
        status: string;
        entity: string;
        url: string;
        summary: string;
        updated_at: string;
      }[]).map((norm) => ({ ...norm, isPersonal: true }))
    : [];
  const norms = [...taggedPublicNorms, ...personalNorms];
  const articles = db
    .prepare(
      `SELECT id, norm_id, article, title, text, topics, status, source_url
       FROM norm_articles
       WHERE article NOT LIKE 'Fragmento %'
       ORDER BY norm_id, id`,
    )
    .all() as {
    id: string;
    norm_id: string;
    article: string;
    title: string;
    text: string;
    topics: string;
    status: string;
    source_url: string | null;
  }[];
  const fragments = db
    .prepare(
      `SELECT norm_id, COUNT(*) as total FROM norm_articles
       WHERE article LIKE 'Fragmento %' GROUP BY norm_id`,
    )
    .all() as { norm_id: string; total: number }[];
  const personalArticles = userId
    ? (db
        .prepare(
          `SELECT id, norm_id, article, title, text, topics, status, source_url
           FROM personal_norm_articles
           WHERE user_id = ?
           ORDER BY created_at, article`,
        )
        .all(userId) as {
        id: string;
        norm_id: string;
        article: string;
        title: string;
        text: string;
        topics: string;
        status: string;
        source_url: string;
      }[])
    : [];

  return norms.map((norm) => ({
    ...norm,
    articles: [...articles, ...personalArticles].filter(
      (article) => article.norm_id === norm.id,
    ),
    fragmentCount: fragments.find((item) => item.norm_id === norm.id)?.total ?? 0,
  }));
}

export function getCorpusStats(userId?: string) {
  const db = getDb();
  const norms = db.prepare("SELECT COUNT(*) as total FROM norms").get() as { total: number };
  const articles = db
    .prepare("SELECT COUNT(*) as total FROM norm_articles")
    .get() as { total: number };
  const municipal = db
    .prepare("SELECT COUNT(*) as total FROM norms WHERE scope = 'municipal'")
    .get() as { total: number };
  const personal = userId
    ? (db
        .prepare(
          `SELECT COUNT(*) as norms,
                  (SELECT COUNT(*) FROM personal_norm_articles WHERE user_id = ?) as articles,
                  SUM(CASE WHEN scope = 'municipal' THEN 1 ELSE 0 END) as municipal
           FROM personal_norms WHERE user_id = ?`,
        )
        .get(userId, userId) as {
        norms: number;
        articles: number;
        municipal: number | null;
      })
    : { norms: 0, articles: 0, municipal: 0 };
  return {
    norms: norms.total + personal.norms,
    articles: articles.total + personal.articles,
    municipal: municipal.total + (personal.municipal ?? 0),
  };
}

export type SavePersonalNormArticleInput = {
  userId: string;
  source: NormSource;
  code: string;
  title: string;
  type: string;
  scope: "nacional" | "municipal";
  year: number;
  entity: string;
  url: string;
  summary: string;
  article: string;
  articleTitle: string;
  articleText: string;
  topics: string;
};

export function savePersonalNormArticle(input: SavePersonalNormArticleInput) {
  const db = getDb();
  return db.transaction(() => {
    let norm = db
      .prepare(
        `SELECT id FROM personal_norms
         WHERE user_id = ? AND url = ? AND code = ?`,
      )
      .get(input.userId, input.url, input.code) as { id: string } | undefined;
    const now = new Date().toISOString();
    if (!norm) {
      norm = { id: randomUUID() };
      db.prepare(`
        INSERT INTO personal_norms
          (id, user_id, source, code, title, type, scope, year, entity, url, summary, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        norm.id,
        input.userId,
        input.source,
        input.code,
        input.title,
        input.type,
        input.scope,
        input.year,
        input.entity,
        input.url,
        input.summary,
        now,
      );
    }

    const articleId = randomUUID();
    const inserted = db
      .prepare(`
        INSERT OR IGNORE INTO personal_norm_articles
          (id, user_id, norm_id, article, title, text, topics, source_url, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        articleId,
        input.userId,
        norm.id,
        input.article,
        input.articleTitle,
        input.articleText,
        input.topics,
        input.url,
        now,
      );
    const existing = db
      .prepare(
        `SELECT id FROM personal_norm_articles WHERE norm_id = ? AND article = ?`,
      )
      .get(norm.id, input.article) as { id: string } | undefined;
    if (!existing) throw new Error("No se pudo recuperar el artículo personal.");
    return { created: inserted.changes > 0, articleId: existing.id };
  })();
}

export function deletePersonalNormArticle(userId: string, articleId: string) {
  const db = getDb();
  return db.transaction(() => {
    const removed = db
      .prepare(
        "DELETE FROM personal_norm_articles WHERE id = ? AND user_id = ?",
      )
      .run(articleId, userId);
    if (removed.changes === 0) return false;
    db.prepare(`
      DELETE FROM personal_norms
      WHERE user_id = ? AND NOT EXISTS (
        SELECT 1 FROM personal_norm_articles a WHERE a.norm_id = personal_norms.id
      )
    `).run(userId);
    return true;
  })();
}

export function listDossiers(userId?: string): DossierRecord[] {
  const db = getDb();
  if (userId) {
    return db
      .prepare("SELECT * FROM dossiers WHERE user_id = ? ORDER BY created_at DESC")
      .all(userId) as DossierRecord[];
  }
  return db
    .prepare("SELECT * FROM dossiers ORDER BY created_at DESC")
    .all() as DossierRecord[];
}

export function getDossier(id: string): DossierRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM dossiers WHERE id = ?")
    .get(id) as DossierRecord | undefined;
  return row ?? null;
}

export function getDossierMessages(dossierId: string) {
  return getDb()
    .prepare("SELECT * FROM messages WHERE dossier_id = ? ORDER BY created_at ASC")
    .all(dossierId) as {
    id: string;
    role: "user" | "assistant";
    content: string;
    citations_json: string | null;
    created_at: string;
  }[];
}

export function getDossierEvents(dossierId: string): EventRecord[] {
  return getDb()
    .prepare("SELECT * FROM events WHERE dossier_id = ? ORDER BY created_at ASC")
    .all(dossierId) as EventRecord[];
}

export function getDossierDocument(dossierId: string): DocumentRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM documents WHERE dossier_id = ? ORDER BY created_at DESC LIMIT 1")
    .get(dossierId) as DocumentRecord | undefined;
  return row ?? null;
}

export function getDocumentById(id: string): DocumentRecord | null {
  const row = getDb()
    .prepare("SELECT * FROM documents WHERE id = ?")
    .get(id) as DocumentRecord | undefined;
  return row ?? null;
}

export function nextDossierCode(municipalityId: string) {
  const year = new Date().getFullYear();
  const prefix = municipalityId === "popayan" ? "POP" : municipalityId.slice(0, 3).toUpperCase();
  const count = getDb()
    .prepare("SELECT COUNT(*) as total FROM dossiers WHERE municipality_id = ? AND code LIKE ?")
    .get(municipalityId, `${prefix}-${year}-%`) as { total: number };
  return `${prefix}-${year}-${String(count.total + 1).padStart(4, "0")}`;
}

export type NewDossierInput = {
  userId: string;
  municipalityId: string;
  title: string;
  description: string;
  type: DocType;
  entity: string;
  objective: string;
  plan: unknown;
  citations: Citation[];
  deadlineDays: number;
  messages: { role: "user" | "assistant"; content: string; citations?: Citation[] }[];
  document: { title: string; content: unknown };
};

export function createDossier(input: NewDossierInput): DossierRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const id = randomUUID();
  const code = nextDossierCode(input.municipalityId);

  const tx = db.transaction(() => {
    db.prepare(
      `INSERT INTO dossiers
       (id, code, user_id, municipality_id, title, description, type, status, entity, objective,
        plan_json, citations_json, deadline_days, deadline_date, filed_at, responded_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'borrador', ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?)`,
    ).run(
      id,
      code,
      input.userId,
      input.municipalityId,
      input.title,
      input.description,
      input.type,
      input.entity,
      input.objective,
      JSON.stringify(input.plan),
      JSON.stringify(input.citations),
      input.deadlineDays,
      now,
      now,
    );

    const insertMessage = db.prepare(
      `INSERT INTO messages (id, dossier_id, role, content, citations_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    input.messages.forEach((message, index) => {
      insertMessage.run(
        randomUUID(),
        id,
        message.role,
        message.content,
        message.citations ? JSON.stringify(message.citations) : null,
        new Date(Date.now() + index).toISOString(),
      );
    });

    db.prepare(
      `INSERT INTO documents (id, dossier_id, kind, title, content_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(
      randomUUID(),
      id,
      input.type,
      input.document.title,
      JSON.stringify(input.document.content),
      now,
    );

    const insertEvent = db.prepare(
      `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    insertEvent.run(
      randomUUID(),
      id,
      "creacion",
      "Expediente creado",
      "El agente generó el plan jurídico y el borrador del documento.",
      null,
      now,
    );
  });

  tx();
  return getDossier(id)!;
}

export function fileDossier(id: string, filedAt: string) {
  const db = getDb();
  const dossier = getDossier(id);
  if (!dossier) return null;
  const deadline = dossier.deadline_days > 0
    ? addBusinessDays(filedAt, dossier.deadline_days)
    : null;
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE dossiers SET status = 'radicado', filed_at = ?, deadline_date = ?, updated_at = ? WHERE id = ?`,
  ).run(filedAt, deadline, now, id);
  db.prepare(
    `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
     VALUES (?, ?, 'radicacion', 'Solicitud radicada', ?, ?, ?)`,
  ).run(
    randomUUID(),
    id,
    `Radicada el ${filedAt}. Término legal: ${dossier.deadline_days} días hábiles.`,
    deadline,
    now,
  );
  if (deadline) {
    db.prepare(
      `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
       VALUES (?, ?, 'vencimiento', 'Vencimiento del término', ?, ?, ?)`,
    ).run(
      randomUUID(),
      id,
      `Fecha límite para respuesta: ${deadline}.`,
      deadline,
      now,
    );
  }
  return getDossier(id);
}

export function respondDossier(id: string, note: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `UPDATE dossiers SET status = 'respondido', responded_at = ?, updated_at = ? WHERE id = ?`,
  ).run(now, now, id);
  db.prepare(
    `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
     VALUES (?, ?, 'respuesta', 'Respuesta registrada', ?, NULL, ?)`,
  ).run(randomUUID(), id, note || "La entidad respondió la solicitud.", now);
  return getDossier(id);
}

export function closeDossier(id: string, note?: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(`UPDATE dossiers SET status = 'cerrado', updated_at = ? WHERE id = ?`).run(now, id);
  db.prepare(
    `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
     VALUES (?, ?, 'cierre', 'Expediente cerrado', ?, NULL, ?)`,
  ).run(randomUUID(), id, note || "El edil cerró el expediente.", now);
  return getDossier(id);
}

export function addNote(id: string, note: string) {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO events (id, dossier_id, type, title, description, due_date, created_at)
     VALUES (?, ?, 'nota', 'Nota de seguimiento', ?, NULL, ?)`,
  ).run(randomUUID(), id, note, now);
  return getDossierEvents(id);
}

export function dashboardStats(userId: string) {
  const db = getDb();
  const dossiers = listDossiers(userId);
  const active = dossiers.filter((d) => d.status === "borrador" || d.status === "radicado");
  const filed = dossiers.filter((d) => d.deadline_date && d.status === "radicado");
  const upcoming = filed
    .filter((d) => d.deadline_date && d.deadline_date >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => (a.deadline_date ?? "").localeCompare(b.deadline_date ?? ""))
    .slice(0, 5);
  const docs = db
    .prepare(
      `SELECT COUNT(*) as total FROM documents d JOIN dossiers x ON x.id = d.dossier_id WHERE x.user_id = ?`,
    )
    .get(userId) as { total: number };
  return { dossiers, active, upcoming, docs: docs.total };
}

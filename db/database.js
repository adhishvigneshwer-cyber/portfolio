const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const DATA_FILE = path.join(__dirname, '..', 'data', 'portfolio.json');
const LOCAL_MESSAGES_FILE = path.join(__dirname, '..', 'data', 'local-messages.json');

let pool = null;

function getPool() {
  if (!process.env.DATABASE_URL) {
    return null;
  }
  if (!pool) {
    const useSSL =
      process.env.DATABASE_SSL === 'true' ||
      process.env.NODE_ENV === 'production' ||
      /neon|supabase|heroku|render|amazonaws/i.test(process.env.DATABASE_URL);

    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: useSSL ? { rejectUnauthorized: false } : false,
      max: 5,
      idleTimeoutMillis: 30000
    });
  }
  return pool;
}

function readSeedFile() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeSeedFile(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

async function ensureDatabaseReady(pgPool) {
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pgPool.query(schemaSql);

  const { rows } = await pgPool.query('SELECT COUNT(*)::int AS count FROM projects');
  if (rows[0].count === 0) {
    const seedSql = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');
    await pgPool.query(seedSql);
  }
}

async function getPortfolioPayload() {
  const seed = readSeedFile();
  const pgPool = getPool();

  if (!pgPool) {
    return {
      source: 'local-json',
      profile: seed.profile,
      projects: seed.projects,
      internships: seed.internships,
      certifications: seed.certifications
    };
  }

  try {
    await ensureDatabaseReady(pgPool);
    const [projectsRes, internshipsRes, certsRes] = await Promise.all([
      pgPool.query('SELECT * FROM projects ORDER BY display_order ASC, id ASC'),
      pgPool.query('SELECT * FROM internships ORDER BY display_order ASC, id ASC'),
      pgPool.query('SELECT * FROM certifications ORDER BY display_order ASC, id DESC')
    ]);

    return {
      source: 'postgresql',
      profile: seed.profile,
      projects: projectsRes.rows,
      internships: internshipsRes.rows,
      certifications: certsRes.rows
    };
  } catch (err) {
    console.warn('[db] Falling back to local JSON store:', err.message);
    return {
      source: 'local-json-fallback',
      profile: seed.profile,
      projects: seed.projects,
      internships: seed.internships,
      certifications: seed.certifications
    };
  }
}

async function getProjects() {
  const payload = await getPortfolioPayload();
  return payload.projects;
}

async function getCertifications() {
  const payload = await getPortfolioPayload();
  return payload.certifications;
}

async function addProject(projectInput) {
  const pgPool = getPool();
  const slug =
    projectInput.slug ||
    projectInput.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

  if (pgPool) {
    await ensureDatabaseReady(pgPool);
    const result = await pgPool.query(
      `INSERT INTO projects (slug, title, category, summary, description, technologies, features, github_url, live_url, image_url, featured, display_order)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        slug,
        projectInput.title,
        projectInput.category,
        projectInput.summary || projectInput.description.slice(0, 140),
        projectInput.description,
        JSON.stringify(projectInput.technologies || []),
        JSON.stringify(projectInput.features || []),
        projectInput.github_url || null,
        projectInput.live_url || null,
        projectInput.image_url || null,
        projectInput.featured !== false,
        Number(projectInput.display_order) || 99
      ]
    );
    return result.rows[0];
  }

  const seed = readSeedFile();
  const newItem = {
    id: seed.projects.length ? Math.max(...seed.projects.map((p) => p.id)) + 1 : 1,
    slug,
    title: projectInput.title,
    category: projectInput.category,
    summary: projectInput.summary || projectInput.description.slice(0, 140),
    description: projectInput.description,
    technologies: projectInput.technologies || [],
    features: projectInput.features || [],
    github_url: projectInput.github_url || null,
    live_url: projectInput.live_url || null,
    image_url: projectInput.image_url || null,
    featured: projectInput.featured !== false,
    display_order: Number(projectInput.display_order) || seed.projects.length + 1
  };
  seed.projects.push(newItem);
  writeSeedFile(seed);
  return newItem;
}

async function addCertification(certInput) {
  const pgPool = getPool();
  if (pgPool) {
    await ensureDatabaseReady(pgPool);
    const result = await pgPool.query(
      `INSERT INTO certifications (title, issuer, completion_date, credential_id, verification_url, preview_url, preview_type, display_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        certInput.title,
        certInput.issuer,
        certInput.completion_date,
        certInput.credential_id || null,
        certInput.verification_url || null,
        certInput.preview_url || null,
        certInput.preview_type || 'image',
        Number(certInput.display_order) || 99
      ]
    );
    return result.rows[0];
  }

  const seed = readSeedFile();
  const newCert = {
    id: seed.certifications.length ? Math.max(...seed.certifications.map((c) => c.id)) + 1 : 1,
    title: certInput.title,
    issuer: certInput.issuer,
    completion_date: certInput.completion_date,
    credential_id: certInput.credential_id || null,
    verification_url: certInput.verification_url || null,
    preview_url: certInput.preview_url || null,
    preview_type: certInput.preview_type || 'image',
    display_order: Number(certInput.display_order) || seed.certifications.length + 1
  };
  seed.certifications.push(newCert);
  writeSeedFile(seed);
  return newCert;
}

async function saveContactMessage({ name, email, subject, message, ipAddress }) {
  const pgPool = getPool();
  if (pgPool) {
    try {
      await ensureDatabaseReady(pgPool);
      const result = await pgPool.query(
        `INSERT INTO contact_messages (name, email, subject, message, ip_address)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, created_at`,
        [name, email, subject, message, ipAddress || null]
      );
      return { storedIn: 'postgresql', ...result.rows[0] };
    } catch (err) {
      console.warn('[db] Contact DB save failed, falling back:', err.message);
    }
  }

  const entry = {
    id: Date.now(),
    name,
    email,
    subject,
    message,
    ipAddress: ipAddress || null,
    created_at: new Date().toISOString()
  };

  try {
    let existing = [];
    if (fs.existsSync(LOCAL_MESSAGES_FILE)) {
      existing = JSON.parse(fs.readFileSync(LOCAL_MESSAGES_FILE, 'utf8'));
    }
    existing.push(entry);
    fs.writeFileSync(LOCAL_MESSAGES_FILE, JSON.stringify(existing, null, 2), 'utf8');
    return { storedIn: 'local-file', id: entry.id, created_at: entry.created_at };
  } catch (err) {
    // Serverless environments (e.g. Vercel without DATABASE_URL) have read-only project dirs
    console.info('[contact] Message received in ephemeral mode:', entry.id);
    return { storedIn: 'memory', id: entry.id, created_at: entry.created_at };
  }
}

module.exports = {
  getPool,
  getPortfolioPayload,
  getProjects,
  getCertifications,
  addProject,
  addCertification,
  saveContactMessage
};

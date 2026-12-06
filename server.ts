import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import express from 'express';
import type { Request, Response } from 'express';

interface StoredPage {
  slug: string;
  title: string;
  html: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

interface PageSummary {
  slug: string;
  title: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
}

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data', 'pages');
const MAX_HTML_BYTES = 2 * 1024 * 1024; // 2 MB per page
const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;

async function ensureDataDir(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function normalizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function generateSlug(): string {
  return `page-${crypto.randomBytes(3).toString('hex')}`;
}

function resolveSafePagePath(slug: string): string | null {
  if (!SLUG_REGEX.test(slug)) {
    return null;
  }
  const resolved = path.resolve(DATA_DIR, `${slug}.json`);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function extractTitleFromHtml(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (match && match[1]) {
    const cleaned = match[1].replace(/\s+/g, ' ').trim();
    if (cleaned.length > 0) {
      return cleaned.slice(0, 120);
    }
  }
  return 'Untitled Page';
}

async function readStoredPage(slug: string): Promise<StoredPage | null> {
  const filePath = resolveSafePagePath(slug);
  if (!filePath) return null;
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as StoredPage;
    if (!parsed || typeof parsed.html !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

async function listStoredPages(): Promise<PageSummary[]> {
  await ensureDataDir();
  const entries = await fs.readdir(DATA_DIR, { withFileTypes: true });
  const summaries: PageSummary[] = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const slug = entry.name.slice(0, -5);
    const page = await readStoredPage(slug);
    if (page) {
      summaries.push({
        slug: page.slug,
        title: page.title,
        sizeBytes: page.sizeBytes,
        createdAt: page.createdAt,
        updatedAt: page.updatedAt,
      });
    }
  }

  summaries.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));
  return summaries;
}

async function startServer(): Promise<void> {
  await ensureDataDir();
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '3mb' }));

  app.get('/api/config', (_req: Request, res: Response) => {
    res.json({
      appUrl: process.env.APP_URL || '',
    });
  });

  app.post('/api/waitlist', async (req: Request, res: Response) => {
    const body = req.body as { email?: unknown } | undefined;
    const rawEmail = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!rawEmail || rawEmail.length > 254 || !emailRegex.test(rawEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    const waitlistPath = path.resolve(process.cwd(), 'data', 'waitlist.json');
    try {
      let entries: Array<{ email: string; joinedAt: string }> = [];
      try {
        const existingRaw = await fs.readFile(waitlistPath, 'utf8');
        const parsed = JSON.parse(existingRaw) as unknown;
        if (Array.isArray(parsed)) {
          entries = parsed.filter(
            (item): item is { email: string; joinedAt: string } =>
              Boolean(item && typeof item.email === 'string' && typeof item.joinedAt === 'string')
          );
        }
      } catch {
        // File does not exist yet
      }

      const alreadyJoined = entries.some((entry) => entry.email === rawEmail);
      if (!alreadyJoined) {
        entries.push({ email: rawEmail, joinedAt: new Date().toISOString() });
        await fs.writeFile(waitlistPath, JSON.stringify(entries, null, 2), 'utf8');
      }

      res.status(alreadyJoined ? 200 : 201).json({
        joined: true,
        alreadyJoined,
        email: rawEmail,
      });
    } catch {
      res.status(500).json({ error: 'Unable to save your waitlist request right now.' });
    }
  });

  app.get('/api/pages', async (_req: Request, res: Response) => {
    try {
      const pages = await listStoredPages();
      res.json({ pages });
    } catch {
      res.status(500).json({ error: 'Unable to load published pages.' });
    }
  });

  app.get('/api/pages/:slug', async (req: Request, res: Response) => {
    const rawSlug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    const slug = normalizeSlug(rawSlug || '');
    const page = await readStoredPage(slug);
    if (!page) {
      res.status(404).json({ error: 'Page not found.' });
      return;
    }
    res.json({ page });
  });

  app.post('/api/pages', async (req: Request, res: Response) => {
    const body = req.body as { slug?: unknown; title?: unknown; html?: unknown } | undefined;
    if (!body || typeof body.html !== 'string') {
      res.status(400).json({ error: 'HTML content is required.' });
      return;
    }

    const html = body.html;
    const sizeBytes = Buffer.byteLength(html, 'utf8');
    if (sizeBytes === 0) {
      res.status(400).json({ error: 'HTML content cannot be empty.' });
      return;
    }
    if (sizeBytes > MAX_HTML_BYTES) {
      res.status(413).json({ error: 'HTML content exceeds the 2 MB limit.' });
      return;
    }

    const requestedSlug =
      typeof body.slug === 'string' && body.slug.trim().length > 0
        ? normalizeSlug(body.slug)
        : generateSlug();

    if (!SLUG_REGEX.test(requestedSlug)) {
      res.status(400).json({
        error: 'Slug must be 1–64 lowercase letters, numbers, or hyphens.',
      });
      return;
    }

    const filePath = resolveSafePagePath(requestedSlug);
    if (!filePath) {
      res.status(400).json({ error: 'Invalid page slug.' });
      return;
    }

    const existing = await readStoredPage(requestedSlug);
    const now = new Date().toISOString();
    const rawTitle =
      typeof body.title === 'string' && body.title.trim().length > 0
        ? body.title.trim().slice(0, 120)
        : extractTitleFromHtml(html);

    const record: StoredPage = {
      slug: requestedSlug,
      title: rawTitle,
      html,
      sizeBytes,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };

    await ensureDataDir();
    await fs.writeFile(filePath, JSON.stringify(record), 'utf8');

    res.status(existing ? 200 : 201).json({
      page: {
        slug: record.slug,
        title: record.title,
        sizeBytes: record.sizeBytes,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      },
    });
  });

  app.delete('/api/pages/:slug', async (req: Request, res: Response) => {
    const rawSlug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    const slug = normalizeSlug(rawSlug || '');
    const filePath = resolveSafePagePath(slug);
    if (!filePath) {
      res.status(400).json({ error: 'Invalid page slug.' });
      return;
    }

    try {
      await fs.unlink(filePath);
      res.json({ deleted: true, slug });
    } catch {
      res.status(404).json({ error: 'Page not found.' });
    }
  });

  // Standalone hosted HTML route: serves raw HTML with an opaque sandbox CSP
  // so interactive user scripts work without same-origin access to the studio.
  app.get('/p/:slug', async (req: Request, res: Response) => {
    const rawSlug = Array.isArray(req.params.slug) ? req.params.slug[0] : req.params.slug;
    const slug = normalizeSlug(rawSlug || '');
    const page = await readStoredPage(slug);

    if (!page) {
      res
        .status(404)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Page Not Found — PageHost</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 440px; background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 32px; text-align: center; }
    h1 { font-size: 20px; margin: 0 0 8px; }
    p { color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 20px; }
    a { display: inline-block; background: #0f172a; color: #fff; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 500; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Hosted page not found</h1>
    <p>This page URL is not currently published on this server. Open the studio to publish or load a portable link.</p>
    <a href="/">Open PageHost Studio</a>
  </div>
</body>
</html>`);
      return;
    }

    res
      .status(200)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .setHeader(
        'Content-Security-Policy',
        'sandbox allow-scripts allow-forms allow-popups allow-modals allow-downloads;'
      )
      .setHeader('X-Content-Type-Options', 'nosniff')
      .setHeader('Referrer-Policy', 'no-referrer')
      .send(page.html);
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/p/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PageHost listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

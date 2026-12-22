import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { runWorkflow } from './workflow.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const production = process.argv.includes('--production');
const liveEnabled = process.env.ENABLE_LIVE_MODEL === 'true' && Boolean(process.env.OPENAI_API_KEY);
const app = express();
app.use(express.json({ limit: '128kb' }));

const Request = z.object({
  brief: z.object({
    title: z.string().trim().min(3).max(100),
    description: z.string().trim().min(20).max(4000),
    audience: z.string().trim().min(2).max(100),
    timeline: z.string().trim().min(2).max(80),
    constraints: z.string().trim().max(500).default(''),
    teamSize: z.number().int().min(1).max(50).optional(),
    priority: z.enum(['balanced', 'speed', 'quality']).optional(),
    templateId: z.string().max(40).optional()
  }),
  documents: z.array(z.object({
    id: z.string().min(1).max(80),
    title: z.string().trim().min(3).max(100),
    text: z.string().trim().min(20).max(6000)
  })).max(5).default([]),
  mode: z.enum(['demo', 'live']).default('demo')
});

app.get('/api/config', (_req, res) => res.json({ liveEnabled }));
app.post('/api/run', async (req, res) => {
  const parsed = Request.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Check the brief fields and try again.' });
  if (parsed.data.mode === 'live' && !liveEnabled)
    return res.status(400).json({ error: 'Live mode is not enabled on this server.' });
  try {
    res.json(await runWorkflow(parsed.data.brief, parsed.data.mode, parsed.data.documents));
  } catch (error) {
    console.error('Workflow failed:', error.message);
    res.status(502).json({ error: 'The workflow could not finish. Check the server terminal and try again.' });
  }
});

if (production) {
  app.use(express.static(path.join(root, 'dist')));
  app.get('/{*path}', (_req, res) => res.sendFile(path.join(root, 'dist/index.html')));
} else {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

app.use((error, _req, res, _next) => {
  console.error('Request failed:', error.message);
  res.status(400).json({ error: 'The request could not be read.' });
});

const port = Number(process.env.PORT || 3000);
app.listen(port, '0.0.0.0', () => console.log('BriefStudio is running at http://localhost:' + port));

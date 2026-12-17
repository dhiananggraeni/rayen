import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.join(DATA_DIR, 'diacare-store.json');

interface StoreData {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'patient' | 'admin';
    consentGiven: boolean;
    consentWoundPhotoAdmin: boolean;
    createdAt: string;
  };
  completedModules: { moduleId: string; completedAt: string }[];
  footExerciseSessions: unknown[];
  riskScreenings: unknown[];
  glucoseLogs: unknown[];
  bmiLogs: unknown[];
  medications: {
    id: string;
    name: string;
    dosageNote: string;
    scheduleTime: string;
    mealTiming: string;
    takenDates: string[];
    createdAt: string;
  }[];
  quizAttempts: unknown[];
  woundRecords: unknown[];
}

function defaultStore(): StoreData {
  return {
    user: {
      id: 'pasien-1',
      name: 'Sahabat DiaCare',
      email: 'pasien@diacare.local',
      role: 'patient',
      consentGiven: false,
      consentWoundPhotoAdmin: false,
      createdAt: new Date().toISOString(),
    },
    completedModules: [],
    footExerciseSessions: [],
    riskScreenings: [],
    glucoseLogs: [],
    bmiLogs: [],
    medications: [],
    quizAttempts: [],
    woundRecords: [],
  };
}

function readStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return defaultStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      ...defaultStore(),
      ...parsed,
      user: { ...defaultStore().user, ...(parsed.user ?? {}) },
    };
  } catch {
    return defaultStore();
  }
}

function writeStore(data: StoreData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function parseDataUrl(dataUrl: string): { mimeType: string; base64: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match) return null;
  return { mimeType: match[1], base64: match[2] };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '12mb' }));

  app.get('/api/me', (_req, res) => {
    const store = readStore();
    res.json({ user: store.user });
  });

  app.post('/api/me/profile', (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 2) {
      res.status(400).json({ error: 'Nama sapaan minimal 2 karakter.' });
      return;
    }
    const store = readStore();
    store.user.name = name;
    writeStore(store);
    res.json({ user: store.user });
  });

  app.post('/api/me/consent', (req, res) => {
    const store = readStore();
    store.user.consentGiven = Boolean(req.body?.consentGiven);
    if (typeof req.body?.consentWoundPhotoAdmin === 'boolean') {
      store.user.consentWoundPhotoAdmin = req.body.consentWoundPhotoAdmin;
    }
    if (typeof req.body?.name === 'string' && req.body.name.trim().length >= 2) {
      store.user.name = req.body.name.trim();
    }
    writeStore(store);
    res.json({ user: store.user });
  });

  app.get('/api/education/progress', (_req, res) => {
    const store = readStore();
    res.json({
      completedModules: store.completedModules,
      footExerciseSessions: store.footExerciseSessions,
    });
  });

  app.post('/api/education/progress', (req, res) => {
    const moduleId = typeof req.body?.moduleId === 'string' ? req.body.moduleId.trim() : '';
    if (!moduleId) {
      res.status(400).json({ error: 'moduleId wajib diisi.' });
      return;
    }
    const store = readStore();
    if (!store.completedModules.some((m) => m.moduleId === moduleId)) {
      store.completedModules.push({ moduleId, completedAt: new Date().toISOString() });
      writeStore(store);
    }
    res.json({ completedModules: store.completedModules });
  });

  app.post('/api/foot-exercise/session', (req, res) => {
    const completedSteps = Number(req.body?.completedSteps);
    const totalSteps = Number(req.body?.totalSteps);
    const durationSeconds = Number(req.body?.durationSeconds);
    const hadFootDiscomfort = Boolean(req.body?.hadFootDiscomfort);
    if (!Number.isFinite(completedSteps) || completedSteps < 1) {
      res.status(400).json({ error: 'Jumlah langkah latihan tidak valid.' });
      return;
    }
    const store = readStore();
    const session = {
      id: `senam_${Date.now()}`,
      completedSteps,
      totalSteps: Number.isFinite(totalSteps) ? totalSteps : 10,
      durationSeconds: Number.isFinite(durationSeconds) ? durationSeconds : 0,
      hadFootDiscomfort,
      createdAt: new Date().toISOString(),
    };
    store.footExerciseSessions.unshift(session);
    writeStore(store);
    res.json({ session, footExerciseSessions: store.footExerciseSessions });
  });

  app.get('/api/screening', (_req, res) => {
    const store = readStore();
    res.json({ screenings: store.riskScreenings });
  });

  app.post('/api/screening', (req, res) => {
    const result = req.body?.result;
    if (!result || typeof result.dmScore !== 'number') {
      res.status(400).json({ error: 'Data skrining risiko tidak valid.' });
      return;
    }
    const store = readStore();
    store.riskScreenings.unshift(result);
    writeStore(store);
    res.json({ result, screenings: store.riskScreenings });
  });

  app.get('/api/glucose', (_req, res) => {
    const store = readStore();
    res.json({ logs: store.glucoseLogs });
  });

  app.post('/api/glucose', (req, res) => {
    const { date, time, timingType, valueMgDl, notes } = req.body ?? {};
    const numeric = Number(valueMgDl);
    if (!date || !time || !timingType || !Number.isFinite(numeric) || numeric < 20 || numeric > 900) {
      res.status(400).json({ error: 'Masukkan angka gula darah yang valid (20 – 900 mg/dL).' });
      return;
    }
    const store = readStore();
    const log = {
      id: `glu_${Date.now()}`,
      date: String(date),
      time: String(time),
      timingType: String(timingType),
      valueMgDl: numeric,
      notes: typeof notes === 'string' ? notes.trim() : '',
      createdAt: new Date().toISOString(),
    };
    store.glucoseLogs.unshift(log);
    writeStore(store);
    res.json({ log, logs: store.glucoseLogs });
  });

  app.delete('/api/glucose/:id', (req, res) => {
    const store = readStore();
    store.glucoseLogs = store.glucoseLogs.filter((l: any) => l.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/bmi', (_req, res) => {
    const store = readStore();
    res.json({ logs: store.bmiLogs });
  });

  app.post('/api/bmi', (req, res) => {
    const { weightKg, heightCm, bmi, category, statusKey } = req.body ?? {};
    if (!Number.isFinite(Number(weightKg)) || !Number.isFinite(Number(heightCm))) {
      res.status(400).json({ error: 'Berat badan dan tinggi badan tidak valid.' });
      return;
    }
    const store = readStore();
    const log = {
      id: `bmi_${Date.now()}`,
      weightKg: Number(weightKg),
      heightCm: Number(heightCm),
      bmi: Number(bmi),
      category: String(category),
      statusKey: String(statusKey || 'normal'),
      createdAt: new Date().toISOString(),
    };
    store.bmiLogs.unshift(log);
    writeStore(store);
    res.json({ log, logs: store.bmiLogs });
  });

  app.get('/api/medications', (_req, res) => {
    const store = readStore();
    res.json({ medications: store.medications });
  });

  app.post('/api/medications', (req, res) => {
    const { name, dosageNote, scheduleTime, mealTiming } = req.body ?? {};
    if (!name || String(name).trim().length < 2 || !scheduleTime) {
      res.status(400).json({ error: 'Nama obat dan jam minum wajib diisi.' });
      return;
    }
    const store = readStore();
    const item = {
      id: `med_${Date.now()}`,
      name: String(name).trim(),
      dosageNote: typeof dosageNote === 'string' ? dosageNote.trim() : '',
      scheduleTime: String(scheduleTime),
      mealTiming: String(mealTiming || 'Sesudah makan'),
      takenDates: [],
      createdAt: new Date().toISOString(),
    };
    store.medications.unshift(item);
    writeStore(store);
    res.json({ medication: item, medications: store.medications });
  });

  app.patch('/api/medications/:id/toggle', (req, res) => {
    const date = typeof req.body?.date === 'string' ? req.body.date : '';
    if (!date) {
      res.status(400).json({ error: 'Tanggal wajib diisi.' });
      return;
    }
    const store = readStore();
    const med = store.medications.find((m) => m.id === req.params.id);
    if (!med) {
      res.status(404).json({ error: 'Pengingat obat tidak ditemukan.' });
      return;
    }
    if (med.takenDates.includes(date)) {
      med.takenDates = med.takenDates.filter((d) => d !== date);
    } else {
      med.takenDates.push(date);
    }
    writeStore(store);
    res.json({ medication: med });
  });

  app.delete('/api/medications/:id', (req, res) => {
    const store = readStore();
    store.medications = store.medications.filter((m) => m.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/quiz', (_req, res) => {
    const store = readStore();
    res.json({ attempts: store.quizAttempts });
  });

  app.post('/api/quiz', (req, res) => {
    const { score, totalQuestions, answers } = req.body ?? {};
    if (typeof score !== 'number' || typeof totalQuestions !== 'number' || totalQuestions <= 0) {
      res.status(400).json({ error: 'Data kuis tidak valid.' });
      return;
    }
    const store = readStore();
    const attempt = {
      id: `quiz_${Date.now()}`,
      score,
      totalQuestions,
      percentage: Math.round((score / totalQuestions) * 100),
      answers: answers ?? {},
      createdAt: new Date().toISOString(),
    };
    store.quizAttempts.unshift(attempt);
    writeStore(store);
    res.json({ result: attempt, attempts: store.quizAttempts });
  });

  app.get('/api/wounds', (_req, res) => {
    const store = readStore();
    res.json({ records: store.woundRecords });
  });

  app.delete('/api/wounds/:id', (req, res) => {
    const store = readStore();
    store.woundRecords = store.woundRecords.filter((w: any) => w.id !== req.params.id);
    writeStore(store);
    res.json({ ok: true });
  });

  app.post('/api/wound/analyze', async (req, res) => {
    const { imageDataUrl, patientNotes, dangerSymptoms, capturedAt } = req.body ?? {};
    if (typeof imageDataUrl !== 'string') {
      res.status(400).json({ error: 'Foto luka wajib diunggah terlebih dahulu.' });
      return;
    }
    const parsed = parseDataUrl(imageDataUrl);
    if (!parsed) {
      res.status(400).json({ error: 'Format gambar tidak dikenali. Gunakan JPG, PNG, atau WebP.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'Layanan analisis foto AI belum aktif karena GEMINI_API_KEY belum terpasang di server. Anda tetap dapat menyimpan catatan dan melihat panduan perawatan kaki.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          'Anda adalah asisten observasi visual foto luka kaki non-diagnostik untuk pasien Diabetes Melitus berbahasa Indonesia. ' +
          'Tugas Anda HANYA menilai kejelasan foto (fokus, pencahayaan, keterlihatan) dan mendeskripsikan warna visual permukaan yang tampak (' +
          'kemerahan, kuning, hitam, putih) secara hati-hati dan non-diagnostik. ' +
          'DILARANG mendiagnosis infeksi, DILARANG menentukan stadium/derajat luka, DILARANG meresepkan obat, dan DILARANG menyebut nama fasilitas kesehatan tertentu.',
        input: [
          {
            type: 'image',
            mime_type: parsed.mimeType,
            data: parsed.base64,
          },
          {
            type: 'text',
            text:
              'Amati foto ini untuk dokumentasi perawatan kaki/luka mandiri. ' +
              (typeof patientNotes === 'string' && patientNotes.trim()
                ? `Catatan pasien: "${patientNotes.trim()}". `
                : '') +
              'Berikan respons JSON sesuai skema.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              qualityCheck: {
                type: 'object',
                properties: {
                  isAcceptable: { type: 'boolean' },
                  sharpness: { type: 'string', enum: ['jelas', 'agak_buram', 'buram'] },
                  lighting: { type: 'string', enum: ['cukup', 'terlalu_gelap', 'silau'] },
                  visibility: { type: 'string', enum: ['jelas', 'terhalang'] },
                  reason: { type: 'string' },
                },
                required: ['isAcceptable', 'sharpness', 'lighting', 'visibility', 'reason'],
              },
              woundAreaDetection: {
                type: 'string',
                enum: ['Area luka terdeteksi', 'Tidak tampak area luka yang jelas'],
              },
              detectedColors: {
                type: 'array',
                items: { type: 'string', enum: ['kemerahan', 'kuning', 'hitam', 'putih'] },
              },
              tissueCharacteristics: {
                type: 'object',
                properties: {
                  granulation: { type: 'string', enum: ['kemungkinan terlihat', 'tidak terlihat'] },
                  slough: { type: 'string', enum: ['kemungkinan terlihat', 'tidak terlihat'] },
                  eschar: { type: 'string', enum: ['kemungkinan terlihat', 'tidak terlihat'] },
                  epithelial: { type: 'string', enum: ['kemungkinan terlihat', 'tidak terlihat'] },
                },
                required: ['granulation', 'slough', 'eschar', 'epithelial'],
              },
              unassessableParts: { type: 'string' },
            },
            required: [
              'qualityCheck',
              'woundAreaDetection',
              'detectedColors',
              'tissueCharacteristics',
              'unassessableParts',
            ],
          },
        },
        store: false,
      });

      const rawJson = interaction.output_text?.trim();
      if (!rawJson) {
        throw new Error('Model tidak mengembalikan hasil analisis.');
      }
      const aiResult = JSON.parse(rawJson);

      const symptoms = Array.isArray(dangerSymptoms)
        ? dangerSymptoms.filter((s: unknown): s is string => typeof s === 'string')
        : [];
      const record = {
        id: `wnd_${Date.now()}`,
        photoDataUrl: imageDataUrl,
        patientNotes: typeof patientNotes === 'string' ? patientNotes.trim() : '',
        dangerSymptoms: symptoms,
        hasDangerAlert: symptoms.length > 0,
        aiResult,
        capturedAt: typeof capturedAt === 'string' ? capturedAt : new Date().toISOString(),
      };

      const store = readStore();
      store.woundRecords.unshift(record);
      writeStore(store);

      res.json({ record });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal menjalankan pengamatan visual foto luka.';
      res.status(500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`DiaCare AI server listening on http://localhost:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

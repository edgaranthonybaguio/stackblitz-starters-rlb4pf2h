const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = 3000;

/* =========================
   DATA
========================= */
let workers = [
  {
    id: 1,
    name: 'Juan Dela Cruz',
    role: 'Laborer',
    site: 'Site A',
    experience: 3,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Maria Santos',
    role: 'Engineer',
    site: 'Site B',
    experience: 5,
    status: 'Active',
  },
];

/* =========================
   GET ALL
========================= */
app.get('/workers', (req, res) => {
  res.json(workers);
});

/* =========================
   GET BY ID (FIXED SAFE)
========================= */
app.get('/workers/:id', (req, res) => {
  const id = Number(req.params.id);
  const worker = workers.find((w) => w.id === id);

  if (!worker) return res.status(404).json({ message: 'Worker not found' });

  res.json(worker);
});

/* =========================
   CREATE WORKER (FIXED ID + VALIDATION)
========================= */
app.post('/workers', (req, res) => {
  const { name, role, site, experience, status } = req.body;

  if (!name || !role || !site || experience === undefined || !status) {
    return res.status(400).json({ message: 'All fields required' });
  }

  const newWorker = {
    id: workers.length ? Math.max(...workers.map((w) => w.id)) + 1 : 1,
    name: name.trim(),
    role: role.trim(),
    site: site.trim(),
    experience: Number(experience),
    status: status.trim(),
  };

  workers.push(newWorker);

  res.status(201).json({
    message: 'Worker added successfully',
    worker: newWorker,
  });
});

/* =========================
   UPDATE FULL WORKER
========================= */
app.put('/workers/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = workers.findIndex((w) => w.id === id);

  if (index === -1) {
    return res.status(404).json({ message: 'Worker not found' });
  }

  workers[index] = {
    id,
    name: req.body.name || workers[index].name,
    role: req.body.role || workers[index].role,
    site: req.body.site || workers[index].site,
    experience: Number(req.body.experience ?? workers[index].experience),
    status: req.body.status || workers[index].status,
  };

  res.json({ message: 'Worker updated', worker: workers[index] });
});

/* =========================
   PATCH STATUS ONLY
========================= */
app.patch('/workers/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const worker = workers.find((w) => w.id === id);

  if (!worker) {
    return res.status(404).json({ message: 'Worker not found' });
  }

  worker.status = req.body.status || worker.status;

  res.json({ message: 'Status updated', worker });
});

/* =========================
   DELETE WORKER
========================= */
app.delete('/workers/:id', (req, res) => {
  const id = Number(req.params.id);

  const before = workers.length;
  workers = workers.filter((w) => w.id !== id);

  if (workers.length === before) {
    return res.status(404).json({ message: 'Worker not found' });
  }

  res.json({ message: 'Worker deleted' });
});

/* =========================
   DELETE ALL
========================= */
app.delete('/workers', (req, res) => {
  workers = [];
  res.json({ message: 'All workers deleted' });
});

/* =========================
   SEARCH (FIXED STRONG)
========================= */
app.get('/workers/search', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();

  if (!q) return res.json(workers);

  const result = workers.filter(
    (w) =>
      w.name.toLowerCase().includes(q) ||
      w.role.toLowerCase().includes(q) ||
      w.site.toLowerCase().includes(q)
  );

  res.json(result);
});

/* =========================
   FILTER BY SITE (FIXED)
========================= */
app.get('/workers/site/:site', (req, res) => {
  const site = req.params.site.toLowerCase().trim();

  const result = workers.filter((w) => w.site.toLowerCase() === site);

  res.json(result);
});

/* =========================
   STATS (FIXED)
========================= */
app.get('/workers/stats', (req, res) => {
  const total = workers.length;
  const active = workers.filter((w) => w.status === 'Active').length;

  res.json({
    totalWorkers: total,
    activeWorkers: active,
    inactiveWorkers: total - active,
  });
});

/* =========================
   START SERVER
========================= */
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

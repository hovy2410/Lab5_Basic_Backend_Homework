const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let notes = [
  {
    id: 1,
    title: 'Welcome to Notes App',
    content: 'This is your first note. You can edit or delete it anytime.',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 2,
    title: 'React Hooks Reminder',
    content: 'Use useEffect cleanup function with setTimeout to debounce search inputs.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];
let nextId = 3;

// GET /api/notes?sort=newest|oldest&q=keyword
app.get('/api/notes', (req, res) => {
  let result = [...notes];
  const { sort, q } = req.query;

  // Tìm kiếm theo từ khóa trong title hoặc content
  if (q && q.trim() !== '') {
    const keyword = q.trim().toLowerCase();
    result = result.filter(
      n =>
        n.title.toLowerCase().includes(keyword) ||
        n.content.toLowerCase().includes(keyword)
    );
  }

  // Sắp xếp theo thời gian tạo
  if (sort === 'oldest') {
    result.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else {
    // Mặc định hoặc sort=newest
    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.json(result);
});

// GET /api/notes/:id
app.get('/api/notes/:id', (req, res) => {
  const note = notes.find(n => n.id === Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'Note not found' });
  res.json(note);
});

// POST /api/notes
app.post('/api/notes', (req, res) => {
  const { title, content = '' } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (typeof content !== 'string' || content.length > 1000) {
    return res.status(400).json({ error: 'Content must be 1000 characters or fewer' });
  }

  const now = new Date().toISOString();
  const newNote = {
    id: nextId++,
    title: title.trim(),
    content: content.trim(),
    createdAt: now,
    updatedAt: now
  };

  notes.push(newNote);
  res.status(201).json(newNote);
});

// PUT /api/notes/:id
app.put('/api/notes/:id', (req, res) => {
  const note = notes.find(n => n.id === Number(req.params.id));
  if (!note) return res.status(404).json({ error: 'Note not found' });

  const { title, content } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: 'Title cannot be empty' });
    }
    note.title = title.trim();
  }

  if (content !== undefined) {
    if (typeof content !== 'string' || content.length > 1000) {
      return res.status(400).json({ error: 'Content must be 1000 characters or fewer' });
    }
    note.content = content.trim();
  }

  note.updatedAt = new Date().toISOString();
  res.json(note);
});

// DELETE /api/notes/:id
app.delete('/api/notes/:id', (req, res) => {
  const index = notes.findIndex(n => n.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Note not found' });

  const deleted = notes.splice(index, 1)[0];
  res.json(deleted);
});

app.listen(PORT, () => {
  console.log(`Notes API running at http://localhost:${PORT}`);
});

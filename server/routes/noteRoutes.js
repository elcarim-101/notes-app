import express from 'express';
import pool from '../db.js';

const router = express.Router();

// 1. READ all notes (GET /api/notes)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM notes ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error while fetching notes' });
  }
});

// 2. CREATE a new note (POST /api/notes)
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    const newNote = await pool.query(
      'INSERT INTO notes (title, content) VALUES ($1, $2) RETURNING *',
      [title, content]
    );

    res.status(201).json(newNote.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error while creating note' });
  }
});

// 3. UPDATE an existing note (PUT /api/notes/:id)
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;

    const updatedNote = await pool.query(
      'UPDATE notes SET title = $1, content = $2 WHERE id = $3 RETURNING *',
      [title, content, id]
    );

    if (updatedNote.rows.length === 0) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json(updatedNote.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error while updating note' });
  }
});

// 4. DELETE a note (DELETE /api/notes/:id)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const deletedNote = await pool.query(
      'DELETE FROM notes WHERE id = $1 RETURNING *',
      [id]
    );

    if (deletedNote.rows.length === 0) {
      return res.status(404).json({ message: 'Note not found' });
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server error while deleting note' });
  }
});

export default router;

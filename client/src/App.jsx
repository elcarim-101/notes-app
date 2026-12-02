import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { getNotes, createNote, updateNote, deleteNote } from './services/noteService.js';

import './App.css';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load all notes when the app mounts
  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const data = await getNotes();
      setNotes(data);
      setError('');
    } catch (err) {
      setError('Could not load notes. Make sure your backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  // Handle both Create and Update
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    try {
      if (editingId) {
        const updated = await updateNote(editingId, { title, content });
        setNotes(notes.map((note) => (note.id === editingId ? updated : note)));
        setEditingId(null);
      } else {
        const created = await createNote({ title, content });
        setNotes([created, ...notes]);
      }
      setTitle('');
      setContent('');
      setError('');
    } catch (err) {
      setError('Failed to save note.');
    }
  };

  // Populate form for editing
  const handleEditClick = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
  };

  // Delete a note
  const handleDelete = async (id) => {
    try {
      await deleteNote(id);
      setNotes(notes.filter((note) => note.id !== id));
      if (editingId === id) handleCancelEdit();
    } catch (err) {
      setError('Failed to delete note.');
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>My Notes</h1>

      {error && <div style={styles.error}>{error}</div>}

      {/* Create / Edit Form */}
      <form onSubmit={handleSubmit} style={styles.form}>
        <input
          type="text"
          placeholder="Note title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={styles.input}
          required
        />
        <textarea
          placeholder="Write your note..."
          rows="4"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={styles.textarea}
          required
        />
        <div style={styles.buttonRow}>
          <button type="submit" style={styles.primaryBtn}>
            {editingId ? <Check size={16} /> : <Plus size={16} />}
            {editingId ? 'Update Note' : 'Add Note'}
          </button>

          {editingId && (
            <button type="button" onClick={handleCancelEdit} style={styles.secondaryBtn}>
              <X size={16} />
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Notes List */}
      {loading ? (
        <p>Loading notes...</p>
      ) : notes.length === 0 ? (
        <p style={styles.empty}>No notes yet. Create one above!</p>
      ) : (
        <div style={styles.grid}>
          {notes.map((note) => (
            <div key={note.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <h3 style={styles.cardTitle}>{note.title}</h3>
                <div style={styles.cardActions}>
                  <button
                    onClick={() => handleEditClick(note)}
                    style={styles.iconBtn}
                    title="Edit note"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    style={{ ...styles.iconBtn, color: '#dc2626' }}
                    title="Delete note"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <p style={styles.cardBody}>{note.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: '720px', margin: '2rem auto', padding: '0 1rem', fontFamily: 'system-ui, sans-serif' },
  heading: { marginBottom: '1.5rem' },
  error: { background: '#fee2e2', color: '#991b1b', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem', padding: '1rem', border: '1px solid #e5e7eb', borderRadius: '8px' },
  input: { padding: '0.6rem', fontSize: '1rem', borderRadius: '6px', border: '1px solid #d1d5db' },
  textarea: { padding: '0.6rem', fontSize: '1rem', borderRadius: '6px', border: '1px solid #d1d5db', resize: 'vertical' },
  buttonRow: { display: 'flex', gap: '0.5rem' },
  primaryBtn: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 500 },
  secondaryBtn: { display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.6rem 1rem', background: '#e5e7eb', color: '#111827', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  empty: { color: '#6b7280' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' },
  card: { border: '1px solid #e5e7eb', borderRadius: '8px', padding: '1rem', background: '#fff' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' },
  cardTitle: { margin: 0, fontSize: '1.1rem' },
  cardActions: { display: 'flex', gap: '0.25rem' },
  iconBtn: { background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.25rem', color: '#4b5563' },
  cardBody: { margin: 0, color: '#374151', whiteSpace: 'pre-wrap' },
};

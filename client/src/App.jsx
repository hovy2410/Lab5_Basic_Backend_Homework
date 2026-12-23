import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:3000/api/notes';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form tạo mới
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Tìm kiếm (Debounce 300ms) & Sắp xếp
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sort, setSort] = useState('newest');

  // Chỉnh sửa inline
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  // Debounce 300ms theo đúng gợi ý đề bài
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Gọi API lấy danh sách mỗi khi debouncedQuery hoặc sort thay đổi
  useEffect(() => {
    fetchNotes();
  }, [debouncedQuery, sort]);

  async function fetchNotes() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ sort });
      if (debouncedQuery.trim()) params.append('q', debouncedQuery.trim());

      const res = await fetch(`${API_URL}?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to fetch notes');
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  // Tạo note mới
  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create note');

      setTitle('');
      setContent('');
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Bắt đầu sửa inline
  function startEdit(note) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setError('');
  }

  // Lưu chỉnh sửa
  async function handleUpdate(id) {
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editTitle, content: editContent })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update note');

      setEditingId(null);
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  // Xóa note
  async function handleDelete(id) {
    setError('');
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete note');
      await fetchNotes();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <h1>My Notes</h1>

      {/* Form thêm mới */}
      <form className="note-form" onSubmit={handleCreate}>
        <input
          type="text"
          placeholder="Note title (required)..."
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          rows="3"
          placeholder="Content (max 1000 characters)..."
          value={content}
          onChange={e => setContent(e.target.value)}
        />
        <div className="form-footer">
          <small>{content.length}/1000</small>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Adding...' : 'Add Note'}
          </button>
        </div>
      </form>

      {/* Thanh tìm kiếm & sắp xếp */}
      <div className="toolbar">
        <input
          type="text"
          placeholder="Search notes..."
          value={searchInput}
          onChange={e => setSearchInput(e.target.value)}
        />
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {/* Hiển thị lỗi */}
      {error && <div className="error-banner">{error}</div>}

      {/* Hiển thị Loading / Empty / Danh sách */}
      {loading ? (
        <p className="status-text">Loading notes...</p>
      ) : notes.length === 0 ? (
        <p className="status-text">No notes yet</p>
      ) : (
        <div className="notes-list">
          {notes.map(note => (
            <div key={note.id} className="note-card">
              {editingId === note.id ? (
                <div className="edit-box">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={e => setEditTitle(e.target.value)}
                  />
                  <textarea
                    rows="3"
                    value={editContent}
                    onChange={e => setEditContent(e.target.value)}
                  />
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleUpdate(note.id)}
                      disabled={submitting}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3>{note.title}</h3>
                  <p className="note-content">{note.content}</p>
                  <div className="note-meta">
                    <span>Updated: {new Date(note.updatedAt).toLocaleString()}</span>
                    <div className="card-actions">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => startEdit(note)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => handleDelete(note.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

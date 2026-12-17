import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Notes({ onLogout }) {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      setNotes(await api('/notes'));
    } catch (err) {
      if (err.status === 401) return onLogout(); // token tidak valid/kedaluwarsa
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function save(e) {
    e.preventDefault();
    setError('');
    try {
      if (editId) {
        await api(`/notes/${editId}`, { method: 'PATCH', body: { title, content } });
      } else {
        await api('/notes', { method: 'POST', body: { title, content } });
      }
      setTitle(''); setContent(''); setEditId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(n) {
    setEditId(n.id); setTitle(n.title); setContent(n.content);
  }

  async function remove(id) {
    await api(`/notes/${id}`, { method: 'DELETE' });
    load();
  }

  // Tombol demo untuk screenshot bukti 401: kirim request TANPA token
  async function testNoToken() {
    const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/notes`);
    alert(`Request tanpa token -> status ${res.status}`);
  }

  return (
    <div>
      <div className="bar">
        <h2>Catatan Saya</h2>
        <div>
          <button className="link" onClick={testNoToken}>Tes tanpa token</button>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      <form className="card" onSubmit={save}>
        <input placeholder="Judul" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={120} />
        <textarea placeholder="Isi catatan" value={content} onChange={(e) => setContent(e.target.value)} rows={3} />
        {error && <p className="error">{error}</p>}
        <button type="submit">{editId ? 'Simpan perubahan' : 'Tambah catatan'}</button>
      </form>

      {notes.map((n) => (
        <div className="card" key={n.id}>
          {/* React meng-escape teks otomatis -> mitigasi XSS (tidak memakai dangerouslySetInnerHTML) */}
          <h3>{n.title}</h3>
          <p>{n.content}</p>
          <button onClick={() => startEdit(n)}>Edit</button>
          <button onClick={() => remove(n.id)}>Hapus</button>
        </div>
      ))}
      {notes.length === 0 && <p>Belum ada catatan.</p>}
    </div>
  );
}

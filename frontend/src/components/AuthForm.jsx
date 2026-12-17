import { useState } from 'react';
import { api, setToken } from '../api.js';

export default function AuthForm({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: { email, password }, auth: false });
        setInfo('Registrasi berhasil, silakan login.');
        setMode('login');
      } else {
        const { accessToken } = await api('/auth/login', {
          method: 'POST',
          body: { email, password },
          auth: false,
        });
        setToken(accessToken);
        onLogin();
      }
    } catch (err) {
      setError(err.status === 429 ? 'Terlalu banyak percobaan. Coba lagi sebentar lagi.' : err.message);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>{mode === 'login' ? 'Login' : 'Registrasi'}</h2>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input type="password" placeholder="Password (min. 6 karakter)" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="error">{error}</p>}
      {info && <p className="info">{info}</p>}
      <button type="submit">{mode === 'login' ? 'Login' : 'Daftar'}</button>
      <button type="button" className="link" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
        {mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Login'}
      </button>
    </form>
  );
}

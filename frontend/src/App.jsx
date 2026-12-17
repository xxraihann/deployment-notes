import { useState } from 'react';
import AuthForm from './components/AuthForm.jsx';
import Notes from './components/Notes.jsx';
import { clearToken, getToken } from './api.js';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  function logout() {
    clearToken();
    setLoggedIn(false);
  }

  return (
    <main>
      <h1>Notes App</h1>
      {loggedIn ? <Notes onLogout={logout} /> : <AuthForm onLogin={() => setLoggedIn(true)} />}
    </main>
  );
}

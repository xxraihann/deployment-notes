# Notes App - JWT Auth + Keamanan Dasar (Tugas Pekan 11)

Aplikasi catatan sederhana. Stack: **NestJS** (backend), **React + Vite** (frontend), **PostgreSQL** (Docker).

## Cara menjalankan

```bash
# 1. Database
docker compose up -d

# 2. Backend (terminal 1)
cd backend
cp .env.example .env      # Windows: copy .env.example .env
npm install
npm run start:dev         # http://localhost:3000

# 3. Frontend (terminal 2)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

## Endpoint

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| POST | /auth/register | publik | Daftar (password di-hash bcrypt) |
| POST | /auth/login | publik, rate limit 5/menit | Mengembalikan `{ accessToken }` |
| GET | /notes | privat (JWT) | Daftar catatan milik user |
| POST | /notes | privat (JWT) | Tambah catatan |
| PATCH | /notes/:id | privat (JWT) | Ubah catatan |
| DELETE | /notes/:id | privat (JWT) | Hapus catatan |

## Peta fitur ke kode

| Materi | File |
|---|---|
| Hash password bcrypt | `backend/src/auth/auth.service.ts` (`register`, `login`) |
| Penerbitan JWT | `backend/src/auth/auth.service.ts` (`login`), `auth.module.ts` |
| Baca token Bearer | `backend/src/auth/jwt.strategy.ts` |
| Guard proteksi (401) | `backend/src/auth/jwt-auth.guard.ts`, dipakai di `notes.controller.ts` |
| Helmet | `backend/src/main.ts` |
| Rate limiting login | `backend/src/auth/auth.controller.ts` (`@Throttle`), `app.module.ts` |
| Mitigasi SQL Injection | `users.service.ts`, `notes.service.ts` (TypeORM parameterized) + `ValidationPipe` di `main.ts` |
| Mitigasi XSS | `frontend/src/components/Notes.jsx` (React escape otomatis) + helmet |

## Cara mengambil screenshot bukti

1. **Response login berisi accessToken**: login di frontend, buka DevTools > Network > klik request `login` > tab Response.
2. **Header Authorization: Bearer**: setelah login, klik request `notes` di Network > Headers > Request Headers.
3. **Response 401 tanpa token**: klik tombol "Tes tanpa token" di aplikasi (muncul alert 401), atau jalankan `curl -i http://localhost:3000/notes`.
4. **Password ter-hash di tabel users**:
   ```bash
   docker compose exec db psql -U postgres -d notesdb -c "SELECT id, email, password FROM users;"
   ```
   Kolom password akan berawalan `$2b$10$...`.
5. **Security header (helmet)**: Network > klik request apa saja ke backend > Response Headers (ada `X-Content-Type-Options`, `Strict-Transport-Security`, dll.), atau `curl -i http://localhost:3000/notes`.
6. **Rate limiting 429**: salah login 6 kali berturut-turut di frontend (atau `for i in 1 2 3 4 5 6; do curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:3000/auth/login -H "Content-Type: application/json" -d '{"email":"a@a.com","password":"salah123"}'; done`). Percobaan ke-6 menghasilkan 429.

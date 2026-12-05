import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { AuthProvider, RequireAuth } from './auth'
import { Welcome, Masuk, Daftar, Beranda, Kata, Kuis, Selesai, Cerita, BacaCerita, Peringkat, Profil, Kontribusi } from './pages/Learner'
import { AdminMasuk, AdminLayout, AdminHome, Verifikasi, Tinjau, AdminMateri, AdminPengguna } from './pages/Admin'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Welcome />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/daftar" element={<Daftar />} />
          <Route path="/belajar" element={<RequireAuth roles={['pelajar', 'kontributor']}><Beranda /></RequireAuth>} />
          <Route path="/pelajaran" element={<RequireAuth roles={['pelajar', 'kontributor']}><Kata /></RequireAuth>} />
          <Route path="/pelajaran/:id" element={<RequireAuth roles={['pelajar', 'kontributor']}><Kata /></RequireAuth>} />
          <Route path="/kuis" element={<RequireAuth roles={['pelajar', 'kontributor']}><Navigate to="/belajar" replace /></RequireAuth>} />
          <Route path="/kuis/:id" element={<RequireAuth roles={['pelajar', 'kontributor']}><Kuis /></RequireAuth>} />
          <Route path="/selesai" element={<RequireAuth roles={['pelajar', 'kontributor']}><Selesai /></RequireAuth>} />
          <Route path="/cerita" element={<RequireAuth roles={['pelajar', 'kontributor']}><Cerita /></RequireAuth>} />
          <Route path="/cerita/:id" element={<RequireAuth roles={['pelajar', 'kontributor']}><BacaCerita /></RequireAuth>} />
          <Route path="/peringkat" element={<RequireAuth roles={['pelajar', 'kontributor']}><Peringkat /></RequireAuth>} />
          <Route path="/profil" element={<RequireAuth roles={['pelajar', 'kontributor']}><Profil /></RequireAuth>} />
          <Route path="/kontribusi" element={<RequireAuth roles={['pelajar', 'kontributor']}><Kontribusi /></RequireAuth>} />
          <Route path="/admin/masuk" element={<AdminMasuk />} />
          <Route path="/admin" element={<RequireAuth roles={['admin']}><AdminLayout /></RequireAuth>}>
            <Route index element={<AdminHome />} />
            <Route path="verifikasi" element={<Verifikasi />} />
            <Route path="verifikasi/:id" element={<Tinjau />} />
            <Route path="materi" element={<AdminMateri />} />
            <Route path="pengguna" element={<AdminPengguna />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  </StrictMode>,
)

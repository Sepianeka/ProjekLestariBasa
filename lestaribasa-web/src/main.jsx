import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import { Welcome, Masuk, Beranda, Kata, Kuis, Selesai } from './pages/Learner'
import { AdminMasuk, AdminLayout, AdminHome, Verifikasi, Tinjau } from './pages/Admin'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/masuk" element={<Masuk />} />
        <Route path="/belajar" element={<Beranda />} />
        <Route path="/pelajaran" element={<Kata />} />
        <Route path="/kuis" element={<Kuis />} />
        <Route path="/selesai" element={<Selesai />} />
        <Route path="/admin/masuk" element={<AdminMasuk />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHome />} />
          <Route path="verifikasi" element={<Verifikasi />} />
          <Route path="verifikasi/:id" element={<Tinjau />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)

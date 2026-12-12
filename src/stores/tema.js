// SIMKA PRO | src/stores/tema.js | v1.1 | 14.38.3: warna tema per pengguna (Merah pondok, Hijau pesantren, Biru teduh) | 12/12/2026
// Mode Terang / Gelap / Ikuti sistem, dan WARNA tema. Keduanya disimpan di peramban dan, bila tersambung server,
// di employees.tema dan employees.warna_tema agar ikut ke perangkat lain. Pengguna yang belum memilih warna
// memakai tema bawaan lembaga (Setelan → Identitas, identitas.tema_bawaan; bawaan Merah pondok).
import { defineStore } from 'pinia'
import { supabase, MODE_DEMO } from '@/lib/supabase'

export const WARNA_TEMA = [
  { k: 'merah', n: 'Merah pondok', isi: '#C7332F', gelap: '#211719' },
  { k: 'hijau', n: 'Hijau pesantren', isi: '#17714A', gelap: '#151E19' },
  { k: 'biru', n: 'Biru teduh', isi: '#1D5BA6', gelap: '#141B27' },
]
const ADA = WARNA_TEMA.map((w) => w.k)
const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null
const ambil = (k, d) => { try { return localStorage.getItem(k) || d } catch { return d } }
const taruh = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k) } catch { /* abaikan */ } }

export const useTema = defineStore('tema', {
  state: () => ({
    pilihan: ambil('simka.tema', 'sistem'), sistemGelap: mq?.matches ?? false,
    warnaPilihan: ADA.includes(ambil('simka.warna', '')) ? ambil('simka.warna', '') : '', // '' = ikuti bawaan lembaga
    bawaan: ADA.includes(ambil('simka.warna.bawaan', '')) ? ambil('simka.warna.bawaan', '') : 'merah',
  }),
  getters: {
    gelap: (s) => s.pilihan === 'gelap' || (s.pilihan === 'sistem' && s.sistemGelap),
    warna: (s) => s.warnaPilihan || s.bawaan,
  },
  actions: {
    pasang() {
      mq?.addEventListener('change', (e) => { this.sistemGelap = e.matches; this.terapkan() })
      this.terapkan()
    },
    terapkan() {
      const el = document.documentElement
      el.classList.toggle('dark', this.gelap)
      for (const k of ADA) el.classList.toggle('tema-' + k, k === this.warna && k !== 'merah')
      const w = WARNA_TEMA.find((x) => x.k === this.warna) || WARNA_TEMA[0]
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', this.gelap ? w.gelap : w.isi)
    },
    async atur(p, employeeId) {
      this.pilihan = p
      taruh('simka.tema', p)
      this.terapkan()
      if (!MODE_DEMO && employeeId) await supabase.from('employees').update({ tema: p }).eq('id', employeeId)
    },
    /** Pilih warna tema ('' = ikuti bawaan lembaga). */
    async aturWarna(w, employeeId) {
      this.warnaPilihan = ADA.includes(w) ? w : ''
      taruh('simka.warna', this.warnaPilihan)
      this.terapkan()
      if (!MODE_DEMO && employeeId) {
        const { error } = await supabase.from('employees').update({ warna_tema: this.warnaPilihan || null }).eq('id', employeeId)
        if (error) console.warn('Warna tema belum tersimpan di server', error.message)
      }
    },
    /** Tema bawaan lembaga (dari identitas.tema_bawaan). */
    aturBawaan(w) {
      const b = ADA.includes(w) ? w : 'merah'
      if (b === this.bawaan) return
      this.bawaan = b; taruh('simka.warna.bawaan', b); this.terapkan()
    },
    /** Selaraskan dengan pilihan yang tersimpan di akun (dipanggil setelah data pegawai dimuat). */
    dariAkun(pegawai) {
      if (!pegawai) return
      const w = ADA.includes(pegawai.warna_tema) ? pegawai.warna_tema : ''
      if (w !== this.warnaPilihan) { this.warnaPilihan = w; taruh('simka.warna', w); this.terapkan() }
    },
  },
})

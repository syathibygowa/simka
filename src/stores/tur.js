// SIMKA PRO | src/stores/tur.js | v1.1 | 14.38.9: tur otomatis aktif bawaan — berjalan setiap aplikasi dibuka sampai selesai atau dinonaktifkan | 12/12/2026
// Disimpan di peramban per akun: tur yang sudah selesai dan sakelar "Tur panduan aktif". Bila nonaktif, ikon kompas
// tetap ada (untuk mengaktifkan lagi) tetapi tanpa angka penanda.
// Tur otomatis (14.38.9): selama aktif, setiap kali aplikasi dibuka tur utama yang belum selesai dijalankan berurutan
// (Mengenal SIMKA PRO, Presensi, lalu tur tugas fungsional). "Lewati" menghentikan rangkaian untuk sesi itu saja;
// tombol "Jangan tampilkan lagi" menonaktifkan tur otomatis untuk akun itu di peramban ini.
import { defineStore } from 'pinia'
import { useSesi } from './sesi'
import { turUntuk, turUtama, DAFTAR_TUR } from '@/lib/turPanduan'

const kunci = () => `simka.tur.${useSesi().pengguna?.id || 'tamu'}`
const baca = () => { try { return JSON.parse(localStorage.getItem(kunci()) || '{}') } catch { return {} } }

export const useTur = defineStore('tur', {
  state: () => ({ selesai: [], aktif: true, berjalan: null, langkah: 0, dimuat: false, otomatis: false }),
  getters: {
    tersedia: () => turUntuk(useSesi()),
    belum() { return this.tersedia.filter((x) => !this.selesai.includes(x.id)) },
    antrean() { return turUtama(useSesi()).filter((x) => !this.selesai.includes(x.id)) },
    penanda() { return this.aktif ? this.belum.length : 0 },
    tur: (s) => DAFTAR_TUR.find((x) => x.id === s.berjalan) || null,
  },
  actions: {
    muat() { const d = baca(); this.selesai = Array.isArray(d.selesai) ? d.selesai : []; this.aktif = d.aktif !== false; this.dimuat = true },
    simpan() { try { localStorage.setItem(kunci(), JSON.stringify({ selesai: this.selesai, aktif: this.aktif })) } catch { /* abaikan */ } },
    aturAktif(v) { this.aktif = !!v; this.simpan() },
    mulai(id, otomatis = false) { if (!DAFTAR_TUR.some((x) => x.id === id)) return; this.otomatis = otomatis; this.berjalan = id; this.langkah = 0 },
    /** Mulai tur utama berikutnya yang belum selesai (bila tur aktif). */
    mulaiOtomatis() { if (!this.aktif || this.berjalan) return false; const x = this.antrean[0]; if (!x) return false; this.mulai(x.id, true); return true },
    nonaktifkan() { this.aktif = false; this.otomatis = false; this.simpan(); this.akhiri() },
    berikut() { if (!this.tur) return; if (this.langkah < this.tur.langkah.length - 1) this.langkah++; else this.akhiri(true) },
    sebelum() { if (this.langkah > 0) this.langkah-- },
    akhiri(tuntas = false) {
      if (this.berjalan && (tuntas || this.langkah > 0) && !this.selesai.includes(this.berjalan)) { this.selesai = [...this.selesai, this.berjalan]; this.simpan() }
      const lanjut = tuntas && this.otomatis && this.aktif
      this.berjalan = null; this.langkah = 0; this.otomatis = false
      if (lanjut) setTimeout(() => this.mulaiOtomatis(), 500)
    },
    ulangSemua() { this.selesai = []; this.simpan() },
  },
})

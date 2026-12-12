// SIMKA PRO | src/stores/tur.js | v1.0 | 14.38.8: keadaan tur panduan (aktif/nonaktif, tur selesai, langkah berjalan) | 12/12/2026
// Disimpan di peramban per akun: tur yang sudah selesai dan sakelar "Tur panduan aktif". Bila nonaktif, ikon kompas
// tetap ada (untuk mengaktifkan lagi) tetapi tanpa angka penanda.
import { defineStore } from 'pinia'
import { useSesi } from './sesi'
import { turUntuk, DAFTAR_TUR } from '@/lib/turPanduan'

const kunci = () => `simka.tur.${useSesi().pengguna?.id || 'tamu'}`
const baca = () => { try { return JSON.parse(localStorage.getItem(kunci()) || '{}') } catch { return {} } }

export const useTur = defineStore('tur', {
  state: () => ({ selesai: [], aktif: true, berjalan: null, langkah: 0, dimuat: false }),
  getters: {
    tersedia: () => turUntuk(useSesi()),
    belum() { return this.tersedia.filter((x) => !this.selesai.includes(x.id)) },
    penanda() { return this.aktif ? this.belum.length : 0 },
    tur: (s) => DAFTAR_TUR.find((x) => x.id === s.berjalan) || null,
  },
  actions: {
    muat() { const d = baca(); this.selesai = Array.isArray(d.selesai) ? d.selesai : []; this.aktif = d.aktif !== false; this.dimuat = true },
    simpan() { try { localStorage.setItem(kunci(), JSON.stringify({ selesai: this.selesai, aktif: this.aktif })) } catch { /* abaikan */ } },
    aturAktif(v) { this.aktif = !!v; this.simpan() },
    mulai(id) { if (!DAFTAR_TUR.some((x) => x.id === id)) return; this.berjalan = id; this.langkah = 0 },
    berikut() { if (!this.tur) return; if (this.langkah < this.tur.langkah.length - 1) this.langkah++; else this.akhiri(true) },
    sebelum() { if (this.langkah > 0) this.langkah-- },
    akhiri(tuntas = false) {
      if (this.berjalan && (tuntas || this.langkah > 0) && !this.selesai.includes(this.berjalan)) { this.selesai = [...this.selesai, this.berjalan]; this.simpan() }
      this.berjalan = null; this.langkah = 0
    },
    ulangSemua() { this.selesai = []; this.simpan() },
  },
})

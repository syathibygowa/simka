// SIMKA PRO | src/lib/versi.js | v14.38.17 | 14.38.17: tur panduan tidak nyangkut | 17/12/2026
// Nomor versi aplikasi yang tampil di halaman Profil. Naikkan setiap kali kode diunggah ke GitHub.
// Keterangan versi tampil kepada pengguna, jadi ditulis tanpa kata "Fase".
export const VERSI_APLIKASI = '14.38.17'
export const KETERANGAN_VERSI = 'Tur panduan tidak lagi nyangkut: kartu penjelasan selalu tampil (dengan tanda Menyiapkan… saat pindah halaman), pindah halaman dan pencarian bagian yang disorot diberi batas waktu, dan galat apa pun tidak mengunci tur.'

// Waktu kode dibangun oleh GitHub Actions; dipakai untuk memastikan versi yang tayang adalah yang terbaru.
/* global __WAKTU_BUILD__ */
export const WAKTU_BUILD = typeof __WAKTU_BUILD__ !== 'undefined' ? __WAKTU_BUILD__ : ''

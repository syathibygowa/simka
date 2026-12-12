// SIMKA PRO | src/lib/versi.js | v14.38.2 | 14.38.2: presensi menunggu GPS akurat | 12/12/2026
// Nomor versi aplikasi yang tampil di halaman Profil. Naikkan setiap kali kode diunggah ke GitHub.
// Keterangan versi tampil kepada pengguna, jadi ditulis tanpa kata "Fase".
export const VERSI_APLIKASI = '14.38.2'
export const KETERANGAN_VERSI = 'Presensi menunggu sinyal GPS akurat sebelum memeriksa lokasi, sehingga lokasi kasar dari menara seluler tidak lagi membuat pegawai di pondok terbaca di luar area'

// Waktu kode dibangun oleh GitHub Actions; dipakai untuk memastikan versi yang tayang adalah yang terbaru.
/* global __WAKTU_BUILD__ */
export const WAKTU_BUILD = typeof __WAKTU_BUILD__ !== 'undefined' ? __WAKTU_BUILD__ : ''

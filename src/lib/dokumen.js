// SIMKA PRO | src/lib/dokumen.js | v1.6 | 14.38.12: status bahaya (Absen, Ditolak, Hapus, Penting) memakai warna merah tetap, tidak ikut tema | 16/12/2026
// Kode validasi dokumen bertanda tangan elektronik: alamat halaman Cek Keabsahan (dibuka dengan memindai QR),
// penyeragaman kode ketikan, label status, dan QR (SVG, tanpa layanan luar).
import { svgQR } from './kartu'
import { alamatAplikasi } from './alamat'
export { svgQR }

/** Alamat publik Cek Keabsahan Dokumen untuk satu kode (mengikuti alamat aplikasi saat ini). */
export function alamatCek(kode) {
  return `${alamatAplikasi()}#/cek/${(kode || '').replace(/-/g, '')}`
}
/** Seragamkan ketikan pengguna menjadi XXXX-XXXX (huruf kapital, tanpa spasi/tanda). */
export function rapikanKode(k) {
  const s = String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
  return s.length > 4 ? `${s.slice(0, 4)}-${s.slice(4)}` : s
}
export const STATUS_DOKUMEN = {
  sah: { n: 'Sah', w: 'presensi', ket: 'Dokumen sah dan tercatat di SIMKA PRO' },
  draf: { n: 'Menunggu tanda tangan', w: 'shift', ket: 'Dokumen belum disahkan oleh semua penanda tangan' },
  ditolak: { n: 'Ditolak', w: 'bahaya', ket: 'Penanda tangan menolak dokumen ini' },
  direvisi: { n: 'Direvisi', w: 'pengajuan', ket: 'Dokumen sudah diganti dengan versi baru' },
  dicabut: { n: 'Dicabut', w: 'bahaya', ket: 'Dokumen sudah dicabut dan tidak berlaku lagi' },
}
export const JENIS_DOKUMEN = {
  pengajuan_pegawai: 'Surat pengajuan pegawai',
  surat_sakit: 'Surat keterangan sakit',
  laporan_kehadiran_pegawai: 'Laporan kehadiran pegawai',
  laporan_kehadiran_santri: 'Laporan kehadiran santri',
  laporan_layanan: 'Laporan layanan',
  surat_keluar: 'Surat keluar',
  slip_gaji: 'Slip gaji',
  kuitansi: 'Kuitansi pembayaran santri',
  tagihan_santri: 'Surat tagihan santri',
  suket_juz: 'Surat keterangan ujian kenaikan juz',
  suket_tahsin: 'Surat keterangan hasil ujian tahsin',
  sertifikat_hafalan: 'Sertifikat hafalan',
  sertifikat_tahfizh: 'Sertifikat Tahfizhul Quran',
}

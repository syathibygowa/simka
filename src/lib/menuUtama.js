// SIMKA PRO | src/lib/menuUtama.js | v1.1 | 14.38.9: urutan terpisah untuk admin (layanan dan verifikasi) dan pimpinan (pantauan) | 12/12/2026
// Menu Utama beranda: tombol tupoksi lebih dulu (menuCepat), lalu menu lain yang terbuka bagi akun itu sesuai Hak Akses,
// diurutkan menurut kebiasaan pakai. Paling banyak 24 tombol (2 halaman × 12). Daftar lengkap ada di halaman Semua menu.
import { menuCepat } from './menuCepat'
import { menuUntuk } from './menu'

const TANPA = new Set(['beranda', 'notifikasi', 'presensi', 'profil', 'tugas', 'jurnal']) // sudah ada di navigasi bawah
const URUT_PIMPINAN = ['pegawai', 'santri', 'izinsantri', 'rekap', 'persuratan', 'klinik', 'rapat', 'tahfizh', 'vervalpresensi', 'datapresensi',
  'pengajuan', 'agenda', 'pengumuman', 'penilaian', 'disiplin', 'security', 'musyrif', 'walikelas', 'gurumapel', 'statistiksantri', 'prestasi',
  'absensisantri', 'kelompoksantri', 'jadwalpelajaran', 'gaji', 'keuangan', 'verifikasi', 'hakakses', 'pengaturan']
// Admin kepegawaian: antrean layanan dan verifikasi lebih dulu
const URUT_ADMIN = ['vervalpresensi', 'pengajuan', 'pegawai', 'datapresensi', 'verifikasi', 'aturpresensi', 'jadwalshift', 'rekap', 'persuratan',
  'pengumuman', 'agenda', 'rapat', 'santri', 'izinsantri', 'berkas', 'gaji', 'keuangan', 'hakakses', 'organisasi', 'pengaturan', 'auditlog']
const URUT_PEGAWAI = ['pengumuman', 'agenda', 'rapat', 'jadwalpelajaran', 'penilaian', 'izinsantri', 'disiplin', 'prestasi', 'santri', 'absensisantri',
  'kelompoksantri', 'statistiksantri', 'jadwalshift']
export const MAKS_MENU_UTAMA = 24

/** @param sesi store sesi (useSesi) */
export function daftarMenuUtama(sesi) {
  const kendali = sesi.isAdmin || sesi.pimpinanTinggi
  const daftar = []
  const ada = (ke) => daftar.some((x) => x.ke === ke)
  const tambah = (x) => { if (x && x.ke && !ada(x.ke) && daftar.length < MAKS_MENU_UTAMA) daftar.push(x) }
  const cepat = menuCepat(sesi.tugas, { shift: sesi.punyaShift, persuratan: sesi.persuratan, gaji: sesi.gaji, gajiLihat: sesi.gajiLihat, keuangan: sesi.keuangan, beban: sesi.beban, tingkat: (k) => sesi.tingkat(k) })
  const terbuka = menuUntuk(sesi.peran, sesi.ciriMenu).filter((m) => !TANPA.has(m.kode))
  const dariMenu = (m) => ({ kode: m.kode, label: m.nama, ikon: m.ikon, warna: m.warna, ke: m.ke })
  const urut = sesi.isAdmin && !sesi.pimpinanTinggi ? URUT_ADMIN : kendali ? URUT_PIMPINAN : URUT_PEGAWAI
  if (kendali) {
    // Pimpinan/admin: menu kendali dulu, tupoksi pribadi (mengajar, halaqah, dst.) tetap masuk sesudahnya
    for (const k of urut) tambah(terbuka.find((m) => m.kode === k) && dariMenu(terbuka.find((m) => m.kode === k)))
    for (const c of cepat) tambah(c)
  } else {
    for (const c of cepat) tambah(c)
    for (const k of urut) tambah(terbuka.find((m) => m.kode === k) && dariMenu(terbuka.find((m) => m.kode === k)))
  }
  for (const m of terbuka) tambah(dariMenu(m))
  return daftar
}

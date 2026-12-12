// SIMKA PRO | src/lib/menuCepat.js | v2.0 | 14.38.9: Menu Utama per fungsional — tombol langsung ke fitur yang paling sering dibuka | 12/12/2026
// Menu cepat beranda: tombol langsung ke fitur kerja sesuai tupoksi, diurutkan menurut yang paling mungkin dibuka lebih dulu.
// Contoh: Security → Gerbang, Santri di Luar, Titipan, Tamu, Kunjungan, Riwayat; Medis → Antrean, Dirawat, Rujukan, Riwayat.
// Pegawai merangkap: tupoksi lapangan (Security/Medis) dulu, lalu asrama, halaqah, kelas, mengajar, ekskul, penguji,
// persuratan, keuangan, gaji, shift. Menu umum melengkapi sampai kelipatan 4 (sedikitnya 8 tombol).
import {
  PhBuildings, PhBookOpenText, PhCheckSquareOffset, PhMedal, PhChalkboardTeacher, PhCalendarDots, PhFirstAidKit, PhShieldCheck,
  PhGraduationCap, PhCalendarStar, PhSignOut, PhUsersThree, PhFileText, PhMegaphone, PhCalendarCheck, PhFolderOpen, PhClockCountdown,
  PhEnvelopeSimple, PhWallet, PhCashRegister, PhChalkboard, PhPresentationChart, PhDoorOpen, PhPackage, PhIdentificationBadge,
  PhClockCounterClockwise, PhBed, PhPaperPlaneTilt, PhHourglass, PhListChecks, PhChartBar, PhExam, PhMicrophoneStage, PhTrophy,
  PhUserList, PhSun, PhTray, PhEnvelopeOpen, PhBookBookmark, PhPaperPlaneRight, PhReceipt, PhInvoice, PhWarningCircle, PhChartPieSlice,
  PhNotebook,
} from '@phosphor-icons/vue'

/** @param {object} t profil tugas (sesi.tugas), @param {object} c ciri tambahan: { shift, persuratan, gaji, gajiLihat, keuangan, beban, tingkat(kode) } */
export function menuCepat(t = {}, c = {}) {
  const fungsi = new Set(t.fungsional || []); const kel = new Set(t.kelompok || [])
  const d = []
  const tambah = (x) => { if (!d.some((y) => y.ke === x.ke)) d.push(x) }
  const m = (kode, label, ket, ikon, warna, ke) => tambah({ kode, label, ket, ikon, warna, ke })
  const asuh = kel.has('kamar') || kel.has('kelas') || kel.has('halaqah')

  // ---------- Security ----------
  if (fungsi.has('SECURITY') || t.gerbang) {
    m('gerbang', 'Gerbang', 'Catat keluar dan masuk santri', PhDoorOpen, 'security', '/security/gerbang')
    m('diluar', 'Santri di Luar', 'Santri yang belum kembali', PhSignOut, 'shift', '/security/diluar')
    m('titipan', 'Titipan', 'Barang titipan di pos', PhPackage, 'pengajuan', '/security/titipan')
    m('tamu', 'Tamu', 'Buku tamu pondok', PhIdentificationBadge, 'pegawai', '/security/tamu')
    m('kunjungan', 'Kunjungan', 'Kunjungan wali santri', PhUsersThree, 'tahfizh', '/security/kunjungan')
    m('riwayatgerbang', 'Riwayat Gerbang', 'Catatan gerbang terdahulu', PhClockCounterClockwise, 'rekap', '/security/riwayat')
  }
  // ---------- Medis (klinik) ----------
  if (fungsi.has('MEDIS') || (t.klinik || []).length) {
    m('antreanklinik', 'Antrean Klinik', 'Santri menunggu diperiksa', PhHourglass, 'klinik', '/klinik/antrean')
    m('dirawat', 'Dirawat', 'Santri dalam perawatan', PhBed, 'santri', '/klinik/dirawat')
    m('rujukan', 'Rujukan', 'Rujukan ke fasilitas kesehatan', PhPaperPlaneTilt, 'pengajuan', '/klinik/rujukan')
    m('riwayatklinik', 'Riwayat Klinik', 'Catatan pemeriksaan', PhClockCounterClockwise, 'laporan', '/klinik/riwayat')
  }
  // ---------- Musyrif (asrama) ----------
  if (kel.has('kamar')) {
    m('musyrif', 'Kontrol Asrama', 'Sesi dan kontrol kamar asuhan', PhBuildings, 'musyrif', '/musyrif/kontrol')
    m('kamar', 'Kamar Asuhan', 'Ringkasan kamar asuhan', PhUsersThree, 'kelompoksantri', '/musyrif/ringkasan')
    m('rekapasrama', 'Rekap Asrama', 'Kehadiran sesi asrama', PhChartBar, 'rekap', '/musyrif/rekap')
  }
  // ---------- Muhaffizh (halaqah) ----------
  if (kel.has('halaqah')) {
    m('setoran', 'Setoran Tahfizh', 'Catat setoran halaqah', PhBookOpenText, 'tahfizh', '/tahfizh/setoran')
    m('tahsin', 'Tahsin', 'Catatan tahsin santri', PhMicrophoneStage, 'tahsin', '/tahfizh/tahsin')
    m('capaian', 'Capaian Hafalan', 'Hafalan santri halaqah', PhTrophy, 'prestasi', '/tahfizh/capaian')
  }
  // ---------- Wali kelas ----------
  if (kel.has('kelas')) {
    m('absensikelas', 'Absensi Kelas', 'Isi kehadiran kelas', PhCheckSquareOffset, 'absensi', '/absensi-santri/sesi')
    m('walikelas', 'Wali Kelas', 'Santri dan catatan kelas', PhChalkboard, 'walikelas', '/wali-kelas/ringkasan')
    m('kehadirankelas', 'Kehadiran Kelas', 'Rekap kehadiran perwalian', PhUserList, 'datapresensi', '/wali-kelas/kehadiran')
    m('rapor', 'Rapor Kelas', 'Rapor santri perwalian', PhExam, 'rapor', '/wali-kelas/rapor')
  }
  // ---------- Guru mata pelajaran ----------
  if (fungsi.has('GURU') || t.mengajar) {
    m('harimengajar', 'Mengajar Hari Ini', 'Jam pelajaran hari ini', PhSun, 'gurumapel', '/guru-mapel/hari')
    m('mengajar', 'Jurnal Mengajar', 'Isi jurnal setiap jam', PhChalkboardTeacher, 'jadwal', '/jurnal/mengajar')
    m('nilai', 'Nilai', 'Nilai rapor mata pelajaran', PhPresentationChart, 'penilaian', '/guru-mapel/nilai')
    m('jadwal', 'Jadwal Mengajar', 'Jadwal pelajaran Anda', PhCalendarDots, 'agenda', '/guru-mapel/jadwal')
  }
  // ---------- Pembina ekskul ----------
  if (kel.has('ekskul')) {
    m('ekskul', 'Pertemuan Ekskul', 'Kehadiran ekskul binaan', PhMedal, 'ekskul', '/ekskul/pertemuan')
    m('jadwalekskul', 'Jadwal Ekskul', 'Jadwal ekskul binaan', PhCalendarCheck, 'jadwal', '/ekskul/jadwal')
    m('nilaiekskul', 'Nilai Ekskul', 'Nilai rapor ekskul', PhExam, 'rapor', '/ekskul/nilai')
  }
  // ---------- Penguji tahfizh ----------
  if (t.penguji) m('ujian', 'Ujian Tahfizh', 'Daftar tunggu penguji', PhGraduationCap, 'verifikasi', '/tahfizh/ujian')
  // ---------- Pengasuh santri (izin) ----------
  if (asuh) m('izin', 'Izin Santri', 'Usulan izin santri asuhan', PhSignOut, 'pengajuan', '/izin-santri/menunggu')
  // ---------- Tata usaha / persuratan ----------
  if ((t.struktural || []).includes('TATA_USAHA') || c.persuratan) {
    m('suratsaya', 'Surat untuk Saya', 'Disposisi dan tindak lanjut', PhTray, 'tatausaha', '/persuratan/untuk-saya')
    m('suratmasuk', 'Surat Masuk', 'Catat surat masuk', PhEnvelopeOpen, 'pengumuman', '/persuratan/masuk')
    m('suratkeluar', 'Surat Keluar', 'Buat dan ajukan surat', PhPaperPlaneRight, 'shift', '/persuratan/keluar')
    m('bukuagenda', 'Buku Agenda', 'Agenda surat', PhBookBookmark, 'rekap', '/persuratan/agenda')
  }
  // ---------- Keuangan santri ----------
  if (c.keuangan) {
    m('pembayaran', 'Pembayaran', 'Catat pembayaran santri', PhReceipt, 'keuangan', '/keuangan/pembayaran')
    m('tagihan', 'Tagihan', 'Tagihan santri', PhInvoice, 'agenda', '/keuangan/tagihan')
    m('tunggakan', 'Tunggakan', 'Santri menunggak', PhWarningCircle, 'klinik', '/keuangan/tunggakan')
    m('ringkasankeu', 'Ringkasan Keuangan', 'Posisi kas dan penerimaan', PhChartPieSlice, 'rekap', '/keuangan/ringkasan')
  }
  // ---------- Gaji ----------
  if (c.gaji) m('gaji', 'Gaji', c.gajiLihat ? 'Periode, slip, laporan' : 'Slip gaji Anda', PhWallet, 'gaji', '/gaji')
  if (c.shift) m('shift', 'Jadwal Shift', 'Giliran tugas', PhCalendarStar, 'shift', '/jadwal-shift')
  if (asuh) m('asuhan', 'Santri Asuhan', 'Kelompok yang Anda ampu', PhUsersThree, 'santri', '/kelompok-santri')

  // ---------- Menu umum setiap pegawai (Jurnal Harian sudah ada di navigasi bawah) ----------
  const umum = [
    { kode: 'pengajuan', label: 'Pengajuan', ket: 'Izin, sakit, cuti', ikon: PhFileText, warna: 'pengajuan', ke: '/pengajuan', fitur: 'pengajuan' },
    { kode: 'lapor', label: 'Laporan', ket: 'Sampaikan laporan', ikon: PhMegaphone, warna: 'laporan', ke: '/lapor', fitur: 'lapor_bidang' },
    { kode: 'agenda', label: 'Agenda', ket: 'Kegiatan pondok', ikon: PhCalendarCheck, warna: 'agenda', ke: '/agenda', fitur: 'agenda' },
    { kode: 'berkas', label: 'Berkas Saya', ket: 'SK, formulir', ikon: PhFolderOpen, warna: 'berkas', ke: '/berkas', fitur: 'berkas_pegawai' },
    { kode: 'jurnalrekap', label: 'Rekap Jurnal', ket: 'Rekap jurnal harian Anda', ikon: PhNotebook, warna: 'tatausaha', ke: '/jurnal/rekap', fitur: 'jurnal_harian' },
    c.beban?.saya && { kode: 'beban', label: 'Beban Kerja', ket: 'Jam per pekan', ikon: PhClockCountdown, warna: 'gaji', ke: '/beban-kerja' },
    { kode: 'rapat', label: 'Rapat', ket: 'Undangan dan notulen', ikon: PhListChecks, warna: 'rapat', ke: '/rapat' },
  ].filter((u) => u && (!u.fitur || !c.tingkat || c.tingkat(u.fitur) >= 1))
  // Tombol tupoksi tidak pernah dipotong; menu umum melengkapi sampai kelipatan 4 (sedikitnya 8 tombol)
  const target = Math.max(8, Math.ceil(d.length / 4) * 4)
  for (const u of umum) { if (d.length >= target) break; tambah(u) }
  return d
}

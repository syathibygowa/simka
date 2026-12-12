// SIMKA PRO | src/lib/turPanduan.js | v1.0 | 14.38.8: isi tur panduan SIMKA PRO (umum dan per tugas) | 12/12/2026
// Daftar tur panduan. Setiap langkah: rute (dibuka lebih dulu bila diisi), sasaran (selektor CSS; boleh beberapa,
// dipakai yang pertama terlihat — mis. navigasi bawah di HP, menu samping di desktop), judul, dan isi.
// Langkah tanpa sasaran (atau sasaran tidak ditemukan) tampil sebagai kartu di tengah layar.
// "syarat" menentukan tur yang ditawarkan kepada akun itu (tugas dan Hak Akses).
import {
  PhCompass, PhFingerprint, PhNotebook, PhSquaresFour, PhFileText, PhBell, PhUserCircle, PhChalkboard,
  PhPresentationChart, PhBuildings, PhBookOpenText, PhCrown, PhShieldCheck, PhStudent,
} from '@phosphor-icons/vue'

const t = (...k) => k.map((x) => `[data-tur="${x}"]`).join(', ')
const ada = (sesi, jenis) => (sesi.kelompokSaya || []).some((k) => k.jenis === jenis)
const TAB = 'main .bilah-tab'
const FAB = '.fab'

export const DAFTAR_TUR = [
  {
    id: 'kenal', judul: 'Mengenal SIMKA PRO', ket: 'Bilah atas, Beranda, pencarian, Menu Utama, dan navigasi', ikon: PhCompass, warna: 'beranda',
    syarat: () => true,
    langkah: [
      { rute: '/', judul: 'Selamat datang di SIMKA PRO', isi: 'Tur ini mengenalkan bagian-bagian utama aplikasi. Ketuk Berikutnya untuk lanjut, atau Lewati bila sudah paham. Tur dapat dibuka lagi kapan saja lewat ikon kompas di bilah atas.' },
      { sasaran: t('judul'), judul: 'Bilah atas', isi: 'Menampilkan nama halaman yang sedang dibuka. Di halaman selain Beranda ada tombol panah untuk kembali.' },
      { sasaran: t('notifikasi'), judul: 'Notifikasi', isi: 'Lonceng berangka berarti ada notifikasi yang belum dibaca: pengajuan yang perlu diputuskan, surat, rapat, ujian, dan lainnya. Ketuk notifikasi untuk langsung membuka menunya.' },
      { sasaran: t('tur'), judul: 'Tur panduan', isi: 'Ikon kompas ini membuka daftar tur. Angkanya menunjukkan tur yang belum Anda selesaikan. Penanda dapat dinonaktifkan dari daftar tur.' },
      { sasaran: t('profil-atas'), judul: 'Akun Anda', isi: 'Ketuk foto atau inisial untuk membuka Profil: tema tampilan, kartu pegawai, rekam kepegawaian, dan ganti kata sandi.' },
      { sasaran: t('sapaan'), judul: 'Sapaan dan waktu', isi: 'Nama, jabatan, jam WITA, serta tanggal Masehi dan Hijriah. Warna bagian ini mengikuti tema pilihan Anda.' },
      { sasaran: t('cari'), judul: 'Cari menu atau keperluan', isi: 'Ketik yang Anda butuhkan, misalnya "izin", "rapor", "slip", atau "hafalan". SIMKA menampilkan menu yang sesuai dan dapat Anda buka. Hanya menu yang boleh Anda akses yang muncul.' },
      { sasaran: t('kartu-presensi'), judul: 'Presensi hari ini', isi: 'Ringkasan sesi presensi Anda hari ini. Kotak kecil di bawahnya menandai sesi yang sudah tercatat. Ketuk tombol Presensi untuk melakukan presensi.' },
      { sasaran: t('banner'), judul: 'Pengumuman dan agenda', isi: 'Pengumuman terbaru, agenda terdekat, dan hari libur berikutnya. Geser ke samping atau ketuk titik di bawahnya untuk berpindah, lalu ketuk Lihat detail.' },
      { sasaran: t('menu-utama'), judul: 'Menu Utama', isi: 'Menu yang paling sering Anda pakai sesuai tugas (wali kelas, guru, musyrif, muhaffizh, dan lainnya). Di HP, geser kisi ke kiri untuk halaman berikutnya.' },
      { sasaran: t('tugas-hari-ini', 'aksi-wajib'), judul: 'Perlu Anda selesaikan', isi: 'Tugas hari ini, misalnya absensi kelas, jurnal mengajar, atau setoran halaqah yang belum diisi. Ketuk untuk langsung mengerjakannya.' },
      { sasaran: '#judul-untuk-anda', judul: 'Untuk Anda', isi: 'Jurnal harian, pengajuan, agenda, pengumuman, dan berkas yang berkaitan dengan Anda.' },
      { sasaran: t('nav-beranda', 'sidebar'), judul: 'Navigasi', isi: 'Beranda membawa Anda kembali ke halaman ini dari mana saja. Di komputer, semua menu ada di menu samping kiri.' },
      { sasaran: t('nav-jurnal', 'sidebar'), judul: 'Jurnal', isi: 'Isi jurnal harian (ceklist tugas) dan jurnal mengajar bagi guru.' },
      { sasaran: t('nav-presensi', 'sidebar'), judul: 'Presensi', isi: 'Tombol bulat di tengah untuk presensi datang dan pulang, lengkap dengan GPS dan selfie.' },
      { sasaran: t('nav-tugas', 'sidebar'), judul: 'Menu', isi: 'Semua menu yang dapat Anda buka, lengkap dengan pencarian dan saringan per kelompok.' },
      { sasaran: t('nav-profil', 'profil-atas'), judul: 'Profil', isi: 'Pengaturan akun dan tampilan Anda.' },
      { judul: 'Selesai', isi: 'Anda sudah mengenal bagian utama SIMKA PRO. Coba juga tur Presensi, Jurnal, Menu, Pengajuan, dan tur sesuai tugas Anda dari ikon kompas.' },
    ],
  },
  {
    id: 'presensi', judul: 'Presensi harian', ket: 'Jam server, GPS dan akurasi, selfie, sesi, riwayat', ikon: PhFingerprint, warna: 'presensi',
    syarat: (s) => s.tingkat('presensi') >= 1,
    langkah: [
      { rute: '/presensi', sasaran: t('presensi-jam'), judul: 'Jam server', isi: 'Waktu presensi memakai jam server (WITA), bukan jam HP. Mengubah jam HP tidak berpengaruh.' },
      { sasaran: t('presensi-lokasi'), judul: 'Lokasi dan akurasi GPS', isi: 'Menunjukkan titik pondok terdekat dan apakah Anda di dalam area. Garis akurasi hijau berarti GPS sudah tepat. Bila lemah: nyalakan Lokasi mode akurasi tinggi, pindah ke tempat terbuka atau dekat jendela, lalu tunggu beberapa detik.' },
      { sasaran: t('presensi-tombol'), judul: 'Tombol presensi', isi: 'Ketuk untuk presensi datang atau pulang. Aplikasi menunggu GPS akurat ("Mencari GPS…"), lalu meminta selfie. Selfie wajib di setiap presensi.' },
      { sasaran: t('presensi-sesi'), judul: 'Sesi hari ini', isi: 'Daftar sesi kerja Anda sesuai pola jabatan: jam buka, jam tutup, dan statusnya (hadir, terlambat, terlewat). Lewat batas toleransi tercatat terlambat.' },
      { judul: 'Di luar area pondok?', isi: 'Bila sedang tugas di luar, presensi tetap dapat dikirim dengan alasan dan akan diverifikasi admin. Bila Anda di pondok tetapi terbaca di luar, tunggu GPS akurat dulu sebelum mengirim. Izin atau sakit diajukan lewat menu Pengajuan.' },
    ],
  },
  {
    id: 'jurnal', judul: 'Jurnal harian', ket: 'Ceklist tugas harian dan jurnal mengajar', ikon: PhNotebook, warna: 'tatausaha',
    syarat: (s) => s.tingkat('jurnal_harian') >= 1,
    langkah: [
      { rute: '/jurnal', sasaran: TAB, judul: 'Tab jurnal', isi: 'Jurnal harian berisi ceklist tugas sesuai jabatan. Guru juga punya tab Jurnal mengajar untuk setiap jam pelajaran.' },
      { sasaran: 'main .kartu', judul: 'Isi jurnal', isi: 'Centang butir yang sudah dikerjakan, tambahkan kegiatan lain bila ada, lalu simpan. Jurnal yang dikembalikan atasan perlu diperbaiki lalu dikirim ulang.' },
      { judul: 'Tips', isi: 'Isi jurnal setiap hari. Jurnal yang kosong ikut terlihat di rekap atasan dan indikator kinerja bidang.' },
    ],
  },
  {
    id: 'menu', judul: 'Menu dan pencarian', ket: 'Semua menu, saringan kelompok, dan pencarian', ikon: PhSquaresFour, warna: 'tugas',
    syarat: () => true,
    langkah: [
      { rute: '/tugas', sasaran: 'main input[type="search"]', judul: 'Cari menu', isi: 'Ketik nama menu atau keperluan, misalnya "izin" atau "rapor". Kata sehari-hari juga dikenali.' },
      { sasaran: t('saring-menu'), judul: 'Saringan kelompok', isi: 'Tampilkan hanya satu kelompok, misalnya Presensi, Santri, atau Tugas fungsional.' },
      { sasaran: 'main section.kartu', judul: 'Kelompok menu', isi: 'Menu dikelompokkan menurut fungsinya. Paling atas ada "Sering Anda pakai" sesuai tugas Anda. Menu yang tampil mengikuti hak akses akun Anda.' },
    ],
  },
  {
    id: 'pengajuan', judul: 'Pengajuan izin, sakit, cuti', ket: 'Mengajukan, persetujuan berjenjang, unduh surat', ikon: PhFileText, warna: 'pengajuan',
    syarat: (s) => s.tingkat('pengajuan') >= 1,
    langkah: [
      { rute: '/pengajuan', sasaran: TAB, judul: 'Pengajuan saya dan persetujuan', isi: 'Tab Pengajuan saya berisi pengajuan Anda. Pimpinan juga melihat tab Persetujuan untuk pengajuan yang menunggu keputusannya.' },
      { sasaran: 'main .kartu', judul: 'Sisa cuti dan riwayat', isi: 'Sisa cuti tahunan dan riwayat pengajuan beserta statusnya (menunggu, disetujui, ditolak).' },
      { sasaran: FAB, judul: 'Ajukan', isi: 'Pilih jenis: Izin, Sakit, Dinas Luar, atau Cuti. Isi tanggal dan alasan, lampirkan bukti bila diminta, lalu kirim.' },
      { judul: 'Alur persetujuan', isi: 'Pengajuan berjenjang menurut lamanya: Kepala Bidang, lalu Direktur/Wakil Direktur, dan Ketua Yayasan bila perlu. Setiap keputusan dikirim sebagai notifikasi. Surat yang sudah disetujui dapat diunduh dan dicetak.' },
    ],
  },
  {
    id: 'notifikasi', judul: 'Notifikasi', ket: 'Membaca dan membuka notifikasi', ikon: PhBell, warna: 'notifikasi',
    syarat: () => true,
    langkah: [
      { rute: '/notifikasi', sasaran: 'main .kartu, main ul', judul: 'Daftar notifikasi', isi: 'Notifikasi yang belum dibaca ditandai. Ketuk notifikasi untuk membuka menu terkait. Notifikasi otomatis ditandai sudah dibaca.' },
      { judul: 'Notifikasi di HP', isi: 'Izinkan notifikasi saat diminta agar pemberitahuan penting muncul di HP meski aplikasi tertutup.' },
    ],
  },
  {
    id: 'profil', judul: 'Profil dan tampilan', ket: 'Tema warna, mode gelap, kartu pegawai, data diri', ikon: PhUserCircle, warna: 'profil',
    syarat: () => true,
    langkah: [
      { rute: '/profil', sasaran: t('tema'), judul: 'Tema tampilan', isi: 'Pilih mode Terang, Gelap, atau ikuti Sistem, serta warna tema: Merah pondok, Hijau pesantren, atau Biru teduh. Pilihan tersimpan di akun dan ikut ke HP lain.' },
      { sasaran: 'main .kartu', judul: 'Menu profil', isi: 'Kartu pegawai, rekam kepegawaian, surat teguran, data kepegawaian saya (perubahan diverifikasi superadmin), ganti kata sandi, dan keluar.' },
    ],
  },
  {
    id: 'walikelas', judul: 'Wali Kelas', ket: 'Absensi kelas, kehadiran, rapor, catatan wali', ikon: PhChalkboard, warna: 'walikelas',
    syarat: (s) => ada(s, 'kelas'),
    langkah: [
      { rute: '/wali-kelas', sasaran: TAB, judul: 'Menu Wali Kelas', isi: 'Tab Semua kelas, Dasbor, Santri, Kehadiran kelas, Rapor, dan catatan wali untuk kelas perwalian Anda.' },
      { sasaran: 'main .kartu', judul: 'Ringkasan kelas', isi: 'Absensi hari ini, persentase kehadiran, dan jurnal guru. Ketuk kartu kelas untuk membuka dasbornya.' },
      { judul: 'Absensi dan rapor', isi: 'Absensi kelas harian diisi lewat Absensi Kelas di Menu Utama. Rapor dipratinjau per lembar F4 lalu dicetak dari tab Rapor setelah nilai lengkap.' },
    ],
  },
  {
    id: 'gurumapel', judul: 'Guru Mapel', ket: 'Jadwal, jurnal mengajar, kehadiran, nilai', ikon: PhPresentationChart, warna: 'gurumapel',
    syarat: (s) => !!s.tugas?.mengajar,
    langkah: [
      { rute: '/guru-mapel', sasaran: TAB, judul: 'Menu Guru Mapel', isi: 'Hari ini, Jadwal mengajar, Rekap mengajar, Jurnal mengajar, Kehadiran santri, dan Nilai.' },
      { sasaran: 'main .kartu', judul: 'Isi per jam pelajaran', isi: 'Isi jurnal mengajar dan absensi santri setiap jam pelajaran. Nilai diisi per kelas–mapel di tab Nilai.' },
      { judul: 'Tips', isi: 'Kirim jadwal mengajar hari ini ke grup WhatsApp dari tab Hari ini. Rekap mengajar menunjukkan JP terlaksana dan yang belum diisi.' },
    ],
  },
  {
    id: 'musyrif', judul: 'Musyrif', ket: 'Sesi asrama, pengontrolan kamar, laporan WA', ikon: PhBuildings, warna: 'musyrif',
    syarat: (s) => ada(s, 'kamar'),
    langkah: [
      { rute: '/musyrif', sasaran: TAB, judul: 'Menu Musyrif', isi: 'Semua kamar, Dasbor, Sesi & kontrol, rekap kehadiran, perizinan, dan Pengaturan.' },
      { sasaran: 'main .kartu', judul: 'Kamar asuhan', isi: 'Kehadiran asrama per kamar dan sesi yang belum diisi. Ketuk kamar untuk mengisi absensi.' },
      { judul: 'Sesi & kontrol', isi: 'Isi absensi sesi wajib dan centang butir pengontrolan kamar di setiap sesi, lalu kirim laporan ke grup WhatsApp.' },
    ],
  },
  {
    id: 'tahfizh', judul: 'Tahfizh', ket: 'Setoran, tahsin, capaian, ujian', ikon: PhBookOpenText, warna: 'tahfizh',
    syarat: (s) => ada(s, 'halaqah') || s.tingkat('tahfizh') >= 1,
    langkah: [
      { rute: '/tahfizh', sasaran: TAB, judul: 'Menu Tahfizh', isi: 'Setoran, Tahsin, Capaian, Ujian, Khataman, UTAS, dokumen, dan rapor tahfizh.' },
      { sasaran: 'main .kartu', judul: 'Halaqah', isi: 'Ketuk kartu halaqah: isi absensi dahulu, lalu setoran (sabaq, sabqi, manzil) pada halaman yang sama.' },
      { judul: 'Ujian', isi: 'Rekomendasikan santri untuk ujian kenaikan juz atau sertifikasi. Penguji menerima daftar tunggu dan hasilnya dikirim ke muhaffizh.' },
    ],
  },
  {
    id: 'pimpinan', judul: 'Pimpinan', ket: 'Layar Pantauan, persetujuan, pelaporan', ikon: PhCrown, warna: 'pegawai',
    syarat: (s) => s.isAdmin || !!s.tugas?.pimpinan || s.tingkat('pantauan') >= 1,
    langkah: [
      { rute: '/', sasaran: t('pantauan'), judul: 'Layar Pantauan', isi: 'Slide statistik langsung (santri, pegawai, tahfizh, asrama, klinik, security, dan lainnya) untuk dipresentasikan atau ditampilkan di SmartTV.' },
      { sasaran: '#judul-untuk-anda', judul: 'Menunggu keputusan', isi: 'Surat, pengajuan, dan dokumen yang menunggu tanda tangan atau keputusan Anda tampil di sini dan di notifikasi.' },
      { rute: '/rekap', sasaran: TAB, judul: 'Pelaporan', isi: 'Laporan presensi harian, kehadiran pegawai dan santri, dan laporan fungsional untuk periode apa pun, siap dicetak atau diekspor ke Excel.' },
    ],
  },
  {
    id: 'admin', judul: 'Admin dan superadmin', ket: 'Data pegawai, verifikasi, verval, hak akses, setelan', ikon: PhShieldCheck, warna: 'hakakses',
    syarat: (s) => s.isAdmin,
    langkah: [
      { rute: '/pegawai', sasaran: TAB, judul: 'Data Pegawai', isi: 'Kelola data pegawai, tim kerja, dan cetak kartu. Impor dari Excel tersedia di bagian atas.' },
      { rute: '/verval-presensi', sasaran: TAB, judul: 'Verval Presensi', isi: 'Periksa presensi di luar area dan pengajuan perubahan presensi, lalu setujui atau tolak.' },
      { rute: '/atur-presensi', sasaran: TAB, judul: 'Penjadwalan', isi: 'Titik GPS dan radiusnya, pola kerja, sesi, dan jadwal setiap jabatan.' },
      { rute: '/hak-akses', sasaran: TAB, judul: 'Hak Akses', isi: 'Khusus superadmin: atur setiap menu per jabatan, bidang, atau individu (Tidak ada, Lihat, Input/ubah, Kelola).' },
      { rute: '/pengaturan', sasaran: TAB, judul: 'Setelan', isi: 'Khusus superadmin: identitas lembaga dan tema bawaan, kalender, logo, kop, penanda tangan, penomoran, template WA, dan integrasi.' },
    ],
  },
  {
    id: 'santri', judul: 'Data santri dan perizinan', ket: 'Data santri, absensi, perizinan', ikon: PhStudent, warna: 'santri',
    syarat: (s) => s.tingkat('data_santri') >= 1 || s.isAdmin,
    langkah: [
      { rute: '/santri', sasaran: 'main input[type="search"], main .isian', judul: 'Data Santri', isi: 'Cari santri menurut nama atau NIS, saring per kelas, kamar, atau status, lalu ketuk untuk melihat Rekam Kesantrian.' },
      { rute: '/izin-santri', sasaran: TAB, judul: 'Perizinan santri', isi: 'Usulan izin, persetujuan berjenjang, santri yang sedang di luar, dan riwayat. Keluar–masuk dicatat petugas Security di gerbang.' },
    ],
  },
]

/** Tur yang ditawarkan kepada akun ini. */
export const turUntuk = (sesi) => DAFTAR_TUR.filter((x) => { try { return x.syarat(sesi) } catch { return false } })

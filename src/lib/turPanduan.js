// SIMKA PRO | src/lib/turPanduan.js | v2.0 | 14.38.9: tur lengkap per fungsional (Security, Klinik, Ekskul, Persuratan, Keuangan, Gaji, dll.) dan tur otomatis | 12/12/2026
// Daftar tur panduan. Setiap langkah: rute (dibuka lebih dulu bila diisi), sasaran (selektor CSS; boleh beberapa,
// dipakai yang pertama terlihat — mis. navigasi bawah di HP, menu samping di desktop), judul, dan isi.
// Langkah tanpa sasaran (atau sasaran tidak ditemukan) tampil sebagai kartu di tengah layar.
// "syarat" menentukan tur yang ditawarkan kepada akun itu (tugas dan Hak Akses); "utama" (bawaan = syarat) menentukan tur
// yang dijalankan otomatis saat aplikasi dibuka, berurutan sesuai daftar ini, sampai selesai atau tur otomatis dinonaktifkan.
// Sasaran tab: t('tab-<kunci>') — setiap tombol BilahTab memiliki data-tur="tab-<kunci>".
import {
  PhCompass, PhFingerprint, PhNotebook, PhSquaresFour, PhFileText, PhBell, PhUserCircle, PhChalkboard,
  PhPresentationChart, PhBuildings, PhBookOpenText, PhCrown, PhShieldCheck, PhStudent, PhDoorOpen, PhFirstAidKit, PhMedal,
  PhEnvelopeSimple, PhCashRegister, PhWallet, PhCheckSquareOffset, PhSignOut, PhGraduationCap, PhCalendarStar, PhExam,
  PhMegaphone, PhPresentation,
} from '@phosphor-icons/vue'

const t = (...k) => k.map((x) => `[data-tur="${x}"]`).join(', ')
const ada = (sesi, jenis) => (sesi.kelompokSaya || []).some((k) => k.jenis === jenis)
const tab = (k) => t('tab-' + k)
const fungsi = (sesi, k) => (sesi.tugas?.fungsional || []).includes(k)
const asuh = (sesi) => ['kamar', 'kelas', 'halaqah'].some((j) => ada(sesi, j))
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
      { judul: 'Selesai', isi: 'Anda sudah mengenal bagian utama SIMKA PRO. Berikutnya tur sesuai tugas Anda akan tampil. Semua tur dapat dibuka lagi dari ikon kompas.' },
    ],
  },
  {
    id: 'presensi', judul: 'Presensi harian', ket: 'Jam server, GPS dan akurasi, selfie, sesi, riwayat', ikon: PhFingerprint, warna: 'presensi',
    syarat: (s) => s.tingkat('presensi') >= 1,
    langkah: [
      { rute: '/presensi', sasaran: t('presensi-jam'), judul: 'Jam server', isi: 'Waktu presensi memakai jam server (WITA), bukan jam HP. Mengubah jam HP tidak berpengaruh.' },
      { sasaran: t('presensi-lokasi'), judul: 'Lokasi dan akurasi GPS', isi: 'Menunjukkan titik pondok terdekat dan apakah Anda di dalam area. Garis akurasi hijau berarti GPS sudah tepat. Bila lemah: nyalakan Lokasi mode akurasi tinggi, keluar dari ruangan tertutup, lalu tunggu beberapa detik.' },
      { sasaran: t('presensi-tombol'), judul: 'Tombol presensi', isi: 'Ketuk untuk presensi datang atau pulang. Aplikasi menunggu GPS akurat ("Mencari GPS…"), lalu meminta selfie. Selfie wajib di setiap presensi.' },
      { sasaran: t('presensi-sesi'), judul: 'Sesi hari ini', isi: 'Daftar sesi kerja Anda sesuai pola jabatan: jam buka, jam tutup, dan statusnya (hadir, terlambat, terlewat). Lewat batas toleransi tercatat terlambat.' },
      { judul: 'Di luar area pondok?', isi: 'Bila sedang tugas di luar, presensi tetap dapat dikirim dengan alasan dan akan diverifikasi admin. Bila Anda di pondok tetapi terbaca di luar, tunggu GPS akurat dulu sebelum mengirim. Lupa presensi? Ajukan perubahan presensi dari riwayat.' },
    ],
  },
  // ---------------------------------------------------------------- Tugas fungsional
  {
    id: 'security', judul: 'Security', ket: 'Gerbang, santri di luar, titipan, tamu, kunjungan, riwayat', ikon: PhDoorOpen, warna: 'security',
    syarat: (s) => fungsi(s, 'SECURITY') || !!s.tugas?.gerbang || s.tingkat('gerbang') >= 2,
    utama: (s) => fungsi(s, 'SECURITY') || !!s.tugas?.gerbang,
    langkah: [
      { rute: '/security/gerbang', sasaran: tab('gerbang'), judul: 'Gerbang', isi: 'Halaman kerja utama petugas. Catat setiap santri yang keluar atau masuk: cari nama atau NIS, pilih santri, lalu pilih Keluar atau Masuk.' },
      { sasaran: 'main input[type="search"], main .kartu', judul: 'Cari dan catat', isi: 'SIMKA memeriksa izin santri. Santri tanpa izin aktif ditandai, dan petugas dapat membuat izin cepat bila diizinkan ketentuan. Jam keluar–masuk tercatat otomatis.' },
      { rute: '/security/diluar', sasaran: tab('diluar'), judul: 'Santri di luar', isi: 'Santri yang sedang di luar pondok beserta batas kembalinya. Yang terlambat kembali ditandai merah. Ketuk santri untuk mencatat kedatangannya.' },
      { rute: '/security/titipan', sasaran: tab('titipan'), judul: 'Titipan', isi: 'Catat barang titipan dari wali untuk santri (makanan, pakaian, uang, dan lainnya), lalu tandai saat sudah diambil beserta nama pengambilnya.' },
      { rute: '/security/tamu', sasaran: tab('tamu'), judul: 'Tamu', isi: 'Buku tamu pondok: nama, instansi, keperluan, dan orang yang dituju. Tandai tamu yang sudah pulang.' },
      { rute: '/security/kunjungan', sasaran: tab('kunjungan'), judul: 'Kunjungan wali', isi: 'Kunjungan wali santri sesuai jadwal besuk. Catat kedatangan dan selesainya kunjungan.' },
      { rute: '/security/riwayat', sasaran: tab('riwayat'), judul: 'Riwayat gerbang', isi: 'Semua catatan gerbang menurut tanggal, siap dicetak untuk laporan.' },
      { judul: 'Tips Security', isi: 'Angka di setiap tab menunjukkan jumlah yang sedang berlangsung (santri di luar, titipan di pos, tamu di dalam). Periksa tab Di luar setiap pergantian shift.' },
    ],
  },
  {
    id: 'klinik', judul: 'Klinik', ket: 'Antrean, pemeriksaan, perawatan, rujukan, surat sakit', ikon: PhFirstAidKit, warna: 'klinik',
    syarat: (s) => fungsi(s, 'MEDIS') || (s.tugas?.klinik || []).length > 0 || s.tingkat('klinik') >= 2,
    utama: (s) => fungsi(s, 'MEDIS') || (s.tugas?.klinik || []).length > 0,
    langkah: [
      { rute: '/klinik/antrean', sasaran: tab('antrean'), judul: 'Antrean', isi: 'Santri yang datang berobat. Tambahkan santri ke antrean dengan tombol bulat, lalu ketuk namanya untuk mengisi pemeriksaan: keluhan, diagnosis, tindakan, dan obat.' },
      { sasaran: '.fab, main .kartu', judul: 'Catat pasien', isi: 'Hasil pemeriksaan dapat diakhiri dengan Pulang ke asrama, Dirawat di klinik, atau Dirujuk. Surat keterangan sakit dapat dicetak dari pemeriksaan.' },
      { rute: '/klinik/dirawat', sasaran: tab('dirawat'), judul: 'Dirawat', isi: 'Santri yang sedang dirawat di klinik. Tambahkan catatan perkembangan setiap kontrol, lalu tandai sembuh saat santri kembali ke asrama.' },
      { rute: '/klinik/rujukan', sasaran: tab('rujukan'), judul: 'Rujukan', isi: 'Santri yang dirujuk ke puskesmas atau rumah sakit beserta tujuan, pendamping, dan hasilnya.' },
      { rute: '/klinik/riwayat', sasaran: tab('riwayat'), judul: 'Riwayat', isi: 'Seluruh catatan pemeriksaan menurut tanggal. Wali kelas dan musyrif dapat melihat santri yang sakit agar absensinya sesuai.' },
    ],
  },
  {
    id: 'musyrif', judul: 'Musyrif', ket: 'Sesi asrama, pengontrolan kamar, rekap, izin, laporan WA', ikon: PhBuildings, warna: 'musyrif',
    syarat: (s) => ada(s, 'kamar'),
    langkah: [
      { rute: '/musyrif/kontrol', sasaran: tab('kontrol'), judul: 'Sesi & kontrol', isi: 'Halaman kerja harian musyrif. Pilih sesi asrama, isi absensi santri kamar asuhan, lalu centang butir pengontrolan kamar (kebersihan, kerapian, dan lainnya).' },
      { sasaran: 'main .kartu', judul: 'Isi per sesi', isi: 'Sesi yang belum diisi ditandai. Setelah disimpan, laporan sesi dapat dikirim ke grup WhatsApp dengan satu ketukan.' },
      { rute: '/musyrif/ringkasan', sasaran: tab('ringkasan'), judul: 'Semua kamar', isi: 'Kehadiran asrama setiap kamar hari ini. Ketuk kamar untuk membuka dasbornya.' },
      { rute: '/musyrif/rekap', sasaran: tab('rekap'), judul: 'Rekap', isi: 'Rekap kehadiran sesi asrama per santri untuk periode yang dipilih, siap dicetak.' },
      { rute: '/musyrif/izin', sasaran: tab('izin'), judul: 'Perizinan', isi: 'Usulkan izin santri kamar asuhan dan pantau statusnya. Izin yang disetujui diteruskan ke Security di gerbang.' },
    ],
  },
  {
    id: 'tahfizh', judul: 'Tahfizh', ket: 'Setoran, tahsin, capaian, ujian, khataman, rapor', ikon: PhBookOpenText, warna: 'tahfizh',
    syarat: (s) => ada(s, 'halaqah') || s.tingkat('tahfizh') >= 1,
    utama: (s) => ada(s, 'halaqah'),
    langkah: [
      { rute: '/tahfizh/setoran', sasaran: tab('setoran'), judul: 'Setoran', isi: 'Halaman kerja harian muhaffizh. Ketuk kartu halaqah: isi absensi dahulu, lalu setoran (sabaq, sabqi, manzil) setiap santri pada halaman yang sama.' },
      { sasaran: 'main .kartu', judul: 'Halaqah Anda', isi: 'Halaqah yang belum diisi hari ini ditandai. Setoran tersimpan per santri dan langsung menambah capaian hafalannya.' },
      { rute: '/tahfizh/tahsin', sasaran: tab('tahsin'), judul: 'Tahsin', isi: 'Catatan perbaikan bacaan (makhraj, tajwid) dan tingkat tahsin santri.' },
      { rute: '/tahfizh/capaian', sasaran: tab('capaian'), judul: 'Capaian', isi: 'Jumlah hafalan setiap santri dan target semesternya. Santri yang tertinggal target ditandai.' },
      { rute: '/tahfizh/ujian', sasaran: tab('ujian'), judul: 'Ujian', isi: 'Rekomendasikan santri untuk ujian kenaikan juz atau sertifikasi. Penguji menerima daftar tunggu dan hasilnya dikirim kembali kepada muhaffizh.' },
      { rute: '/tahfizh/rapor', sasaran: tab('rapor'), judul: 'Rapor tahfizh', isi: 'Rapor tahfizh per santri dipratinjau per lembar F4, lalu dicetak.' },
    ],
  },
  {
    id: 'walikelas', judul: 'Wali Kelas', ket: 'Absensi kelas, santri, kehadiran, izin, rapor', ikon: PhChalkboard, warna: 'walikelas',
    syarat: (s) => ada(s, 'kelas'),
    langkah: [
      { rute: '/absensi-santri/sesi', sasaran: tab('sesi'), judul: 'Absensi kelas harian', isi: 'Mulai hari dengan absensi kelas: ketuk sesi kelas perwalian, tandai santri yang tidak hadir (sakit, izin, alfa), lalu simpan. Santri di klinik atau sedang izin terisi otomatis.' },
      { rute: '/wali-kelas/dasbor', sasaran: tab('dasbor'), judul: 'Dasbor kelas', isi: 'Kehadiran hari ini, santri yang perlu perhatian, dan jurnal guru di kelas Anda.' },
      { rute: '/wali-kelas/santri', sasaran: tab('santri'), judul: 'Santri', isi: 'Daftar santri perwalian. Ketuk santri untuk Rekam Kesantrian: kehadiran, nilai, hafalan, kesehatan, kedisiplinan, dan catatan wali.' },
      { rute: '/wali-kelas/kehadiran', sasaran: tab('kehadiran'), judul: 'Kehadiran kelas', isi: 'Rekap kehadiran santri per jam pelajaran dari absensi guru mapel.' },
      { rute: '/wali-kelas/izin', sasaran: tab('izin'), judul: 'Perizinan', isi: 'Usulkan izin santri perwalian dan pantau persetujuannya.' },
      { rute: '/wali-kelas/rapor', sasaran: tab('rapor'), judul: 'Rapor', isi: 'Setelah semua guru mengisi nilai, isi catatan wali dan kehadiran, pratinjau rapor per lembar F4, lalu cetak.' },
    ],
  },
  {
    id: 'absensi', judul: 'Absensi santri', ket: 'Sesi saya, rekap, santri yang perlu perhatian', ikon: PhCheckSquareOffset, warna: 'absensi',
    syarat: (s) => (s.kelompokSaya || []).length > 0 || s.tingkat('absensi_kelas') >= 2,
    utama: (s) => (s.kelompokSaya || []).length > 0,
    langkah: [
      { rute: '/absensi-santri/sesi', sasaran: tab('sesi'), judul: 'Sesi saya', isi: 'Semua sesi absensi yang Anda pegang hari ini (kelas, halaqah, asrama, ekskul). Ketuk sesi untuk mengisi. Sesi yang lewat batas waktu ditandai terlambat.' },
      { rute: '/absensi-santri/rekap', sasaran: tab('rekap'), judul: 'Rekap', isi: 'Rekap kehadiran santri per kelompok untuk periode yang dipilih, siap dicetak atau diekspor.' },
      { rute: '/absensi-santri/perhatian', sasaran: tab('perhatian'), judul: 'Perlu perhatian', isi: 'Santri yang sering alfa atau tidak hadir berturut-turut, agar segera ditindaklanjuti.' },
    ],
  },
  {
    id: 'gurumapel', judul: 'Guru Mapel', ket: 'Hari ini, jadwal, jurnal mengajar, kehadiran, nilai', ikon: PhPresentationChart, warna: 'gurumapel',
    syarat: (s) => !!s.tugas?.mengajar,
    langkah: [
      { rute: '/guru-mapel/hari', sasaran: tab('hari'), judul: 'Hari ini', isi: 'Jam pelajaran Anda hari ini. Setiap jam: isi absensi santri dan jurnal mengajar (materi dan catatan). Jam yang belum diisi ditandai.' },
      { rute: '/guru-mapel/jadwal', sasaran: tab('jadwal'), judul: 'Jadwal mengajar', isi: 'Jadwal mengajar sepekan. Jadwal hari ini dapat dikirim ke grup WhatsApp.' },
      { rute: '/guru-mapel/jurnal', sasaran: tab('jurnal'), judul: 'Jurnal mengajar', isi: 'Riwayat jurnal mengajar Anda. Jurnal yang terlewat dapat dilengkapi selama masih dalam batas waktu.' },
      { rute: '/guru-mapel/kehadiran', sasaran: tab('kehadiran'), judul: 'Kehadiran santri', isi: 'Rekap kehadiran santri di mata pelajaran Anda per pertemuan.' },
      { rute: '/guru-mapel/nilai', sasaran: tab('nilai'), judul: 'Nilai', isi: 'Isi nilai rapor per kelas–mapel: ketuk lembar nilai, isi komponen nilai, lalu simpan. Nilai yang terkunci dapat diminta dibuka lewat Permintaan ubah nilai.' },
      { rute: '/guru-mapel/rekap', sasaran: tab('rekap'), judul: 'Rekap mengajar', isi: 'Jam pelajaran yang terlaksana dan yang belum diisi dalam periode tertentu.' },
    ],
  },
  {
    id: 'ekskul', judul: 'Pembina ekskul', ket: 'Pertemuan, jadwal, rekap, nilai rapor ekskul', ikon: PhMedal, warna: 'ekskul',
    syarat: (s) => ada(s, 'ekskul') || s.tingkat('absensi_ekskul') >= 2,
    utama: (s) => ada(s, 'ekskul'),
    langkah: [
      { rute: '/ekskul/pertemuan', sasaran: tab('pertemuan'), judul: 'Pertemuan', isi: 'Setiap pertemuan ekskul: isi kehadiran anggota dan materi kegiatan, lalu simpan.' },
      { rute: '/ekskul/jadwal', sasaran: tab('jadwal'), judul: 'Jadwal', isi: 'Jadwal rutin ekskul binaan Anda.' },
      { rute: '/ekskul/rekap', sasaran: tab('rekap'), judul: 'Rekap', isi: 'Rekap kehadiran anggota ekskul per periode.' },
      { rute: '/ekskul/nilai', sasaran: tab('nilai'), judul: 'Nilai rapor', isi: 'Isi predikat dan keterangan ekskul setiap santri untuk rapor semester.' },
    ],
  },
  {
    id: 'penguji', judul: 'Penguji tahfizh', ket: 'Daftar tunggu ujian dan input hasil', ikon: PhGraduationCap, warna: 'verifikasi',
    syarat: (s) => !!s.tugas?.penguji,
    langkah: [
      { rute: '/tahfizh/ujian', sasaran: tab('ujian'), judul: 'Daftar tunggu ujian', isi: 'Santri yang direkomendasikan muhaffizh untuk ujian kenaikan juz atau sertifikasi tampil di sini.' },
      { sasaran: 'main .kartu', judul: 'Input hasil', isi: 'Ketuk santri, isi nilai setiap aspek, lalu tentukan lulus atau mengulang. Hasil langsung dikirim sebagai notifikasi kepada muhaffizh.' },
    ],
  },
  {
    id: 'izinsantri', judul: 'Perizinan santri', ket: 'Usulan, persetujuan, santri di luar, izin kolektif', ikon: PhSignOut, warna: 'pengajuan',
    syarat: (s) => asuh(s) || s.tingkat('perizinan_santri') >= 1,
    langkah: [
      { rute: '/izin-santri/menunggu', sasaran: tab('menunggu'), judul: 'Menunggu', isi: 'Izin yang sudah diusulkan dan menunggu persetujuan. Usulkan izin baru dengan tombol bulat: pilih santri, jenis izin, tanggal keluar dan kembali, serta alasan.' },
      { rute: '/izin-santri/persetujuan', sasaran: tab('persetujuan'), judul: 'Persetujuan', isi: 'Bagi pemberi persetujuan: setujui atau tolak usulan izin. Izin yang disetujui otomatis diketahui Security di gerbang.' },
      { rute: '/izin-santri/aktif', sasaran: tab('aktif'), judul: 'Aktif', isi: 'Santri yang izinnya sedang berjalan, termasuk yang terlambat kembali.' },
      { rute: '/izin-santri/riwayat', sasaran: tab('riwayat'), judul: 'Riwayat', isi: 'Seluruh izin yang sudah selesai. Surat izin dapat dicetak dari rinciannya.' },
    ],
  },
  {
    id: 'persuratan', judul: 'Persuratan', ket: 'Surat untuk saya, masuk, keluar, buku agenda, template', ikon: PhEnvelopeSimple, warna: 'tatausaha',
    syarat: (s) => !!s.persuratan || (s.tugas?.struktural || []).includes('TATA_USAHA'),
    langkah: [
      { rute: '/persuratan/untuk-saya', sasaran: tab('untuk-saya'), judul: 'Untuk saya', isi: 'Surat dan disposisi yang perlu Anda tindak lanjuti atau tanda tangani. Angka merah berarti ada yang menunggu.' },
      { rute: '/persuratan/masuk', sasaran: tab('masuk'), judul: 'Surat masuk', isi: 'Catat surat masuk, unggah pindaiannya, lalu teruskan sebagai disposisi kepada pejabat terkait.' },
      { rute: '/persuratan/keluar', sasaran: tab('keluar'), judul: 'Surat keluar', isi: 'Buat surat dari template, ajukan untuk ditandatangani, lalu nomor surat diberikan otomatis sesuai penomoran.' },
      { rute: '/persuratan/agenda', sasaran: tab('agenda'), judul: 'Buku agenda', isi: 'Buku agenda surat masuk dan keluar, siap dicetak.' },
      { rute: '/persuratan/template', sasaran: tab('template'), judul: 'Template', isi: 'Template surat yang dapat dipakai ulang beserta isian otomatisnya.' },
    ],
  },
  {
    id: 'keuangan', judul: 'Keuangan santri', ket: 'Pembayaran, tagihan, tunggakan, kas, laporan', ikon: PhCashRegister, warna: 'keuangan',
    syarat: (s) => !!s.keuangan,
    langkah: [
      { rute: '/keuangan/ringkasan', sasaran: tab('ringkasan'), judul: 'Ringkasan', isi: 'Penerimaan, tunggakan, dan posisi kas dan bank saat ini.' },
      { rute: '/keuangan/pembayaran', sasaran: tab('pembayaran'), judul: 'Pembayaran', isi: 'Catat pembayaran santri: cari santri, pilih tagihan yang dibayar, lalu simpan. Kuitansi dapat dicetak atau dikirim ke wali.' },
      { rute: '/keuangan/tagihan', sasaran: tab('tagihan'), judul: 'Tagihan', isi: 'Buat tagihan bulanan atau sekali bayar untuk santri atau kelompok santri.' },
      { rute: '/keuangan/tunggakan', sasaran: tab('tunggakan'), judul: 'Tunggakan', isi: 'Santri yang menunggak beserta jumlahnya. Pengingat dapat dikirim kepada wali.' },
      { rute: '/keuangan/laporan', sasaran: tab('laporan'), judul: 'Laporan', isi: 'Laporan penerimaan dan kas per periode, siap dicetak.' },
    ],
  },
  {
    id: 'gaji', judul: 'Gaji', ket: 'Slip gaji, periode, pinjaman, laporan', ikon: PhWallet, warna: 'gaji',
    syarat: (s) => !!s.gaji,
    langkah: [
      { rute: '/gaji/slip', sasaran: tab('slip'), judul: 'Slip saya', isi: 'Slip gaji Anda setiap periode. Ketuk periode untuk melihat rincian, lalu unduh atau cetak.' },
      { rute: '/gaji/periode', sasaran: tab('periode'), judul: 'Periode gaji', isi: 'Bagi bendahara: buat periode gaji, hitung otomatis dari tarif dan kehadiran, periksa, lalu ajukan penetapan yayasan.' },
      { rute: '/gaji/pinjaman', sasaran: tab('pinjaman'), judul: 'Pinjaman & simpanan', isi: 'Pinjaman dan simpanan pegawai yang dipotong dari gaji.' },
      { rute: '/gaji/laporan', sasaran: tab('laporan'), judul: 'Laporan', isi: 'Rekap gaji per periode dan per bidang, siap dicetak.' },
    ],
  },
  {
    id: 'shift', judul: 'Jadwal shift', ket: 'Giliran tugas Anda', ikon: PhCalendarStar, warna: 'shift',
    syarat: (s) => !!s.punyaShift,
    langkah: [
      { rute: '/jadwal-shift', sasaran: 'main .kartu', judul: 'Jadwal shift', isi: 'Giliran tugas Anda per tanggal. Presensi mengikuti jam shift yang tercantum di sini.' },
    ],
  },
  {
    id: 'penilaian', judul: 'Penilaian', ket: 'Rekap nilai, permintaan ubah nilai, periode, ketentuan rapor', ikon: PhExam, warna: 'penilaian',
    syarat: (s) => !!s.penilaian,
    langkah: [
      { rute: '/penilaian/rekap', sasaran: tab('rekap'), judul: 'Rekap', isi: 'Kelengkapan nilai setiap kelas–mapel. Guru yang belum mengisi dapat diingatkan.' },
      { rute: '/penilaian/permintaan', sasaran: tab('permintaan'), judul: 'Permintaan ubah nilai', isi: 'Setujui atau tolak permintaan guru untuk membuka nilai yang sudah terkunci.' },
      { rute: '/penilaian/periode', sasaran: tab('periode'), judul: 'Periode', isi: 'Atur jadwal pengisian nilai dan penguncian setiap semester.' },
    ],
  },
  // ---------------------------------------------------------------- Umum
  {
    id: 'jurnal', judul: 'Jurnal harian', ket: 'Ceklist tugas harian, jurnal mengajar, rekap', ikon: PhNotebook, warna: 'tatausaha',
    syarat: (s) => s.tingkat('jurnal_harian') >= 1,
    langkah: [
      { rute: '/jurnal/harian', sasaran: tab('harian'), judul: 'Jurnal saya', isi: 'Ceklist tugas harian sesuai jabatan. Centang butir yang sudah dikerjakan, tambahkan kegiatan lain bila ada, lalu simpan.' },
      { sasaran: 'main .kartu', judul: 'Isi setiap hari', isi: 'Jurnal yang dikembalikan atasan perlu diperbaiki lalu dikirim ulang. Jurnal yang kosong ikut terlihat di rekap atasan dan indikator kinerja bidang.' },
      { rute: '/jurnal/mengajar', sasaran: tab('mengajar'), judul: 'Jurnal mengajar', isi: 'Khusus guru: jurnal setiap jam pelajaran (materi, kehadiran, catatan).' },
      { rute: '/jurnal/rekap', sasaran: tab('rekap'), judul: 'Rekap dan laporan', isi: 'Rekap jurnal per pegawai dan tabel ceklist harian, siap dicetak.' },
    ],
  },
  {
    id: 'pengajuan', judul: 'Pengajuan izin, sakit, cuti', ket: 'Mengajukan, persetujuan berjenjang, unduh surat', ikon: PhFileText, warna: 'pengajuan',
    syarat: (s) => s.tingkat('pengajuan') >= 1,
    langkah: [
      { rute: '/pengajuan', sasaran: tab('saya'), judul: 'Pengajuan saya', isi: 'Pengajuan Anda beserta statusnya (menunggu, disetujui, ditolak) dan sisa cuti tahunan.' },
      { sasaran: tab('persetujuan'), judul: 'Persetujuan', isi: 'Bagi pimpinan: pengajuan yang menunggu keputusan Anda. Angka pada tab menunjukkan jumlahnya.' },
      { sasaran: FAB, judul: 'Ajukan', isi: 'Pilih jenis: Izin, Sakit, Dinas Luar, atau Cuti. Isi tanggal dan alasan, lampirkan bukti bila diminta, lalu kirim.' },
      { sasaran: tab('ketentuan'), judul: 'Ketentuan', isi: 'Aturan setiap jenis pengajuan: batas hari, lampiran wajib, dan jenjang persetujuan.' },
      { judul: 'Alur persetujuan', isi: 'Pengajuan berjenjang menurut lamanya: Kepala Bidang, lalu Direktur/Wakil Direktur, dan Ketua Yayasan bila perlu. Setiap keputusan dikirim sebagai notifikasi. Surat yang sudah disetujui dapat diunduh.' },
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
    id: 'rapat', judul: 'Rapat', ket: 'Undangan, kehadiran, notulen', ikon: PhPresentation, warna: 'rapat',
    syarat: () => true, utama: () => false,
    langkah: [
      { rute: '/rapat', sasaran: 'main .kartu', judul: 'Daftar rapat', isi: 'Rapat yang mengundang Anda. Ketuk rapat untuk melihat agenda, konfirmasi hadir, presensi rapat, dan notulen.' },
      { judul: 'Notulen', isi: 'Notulis mengisi notulen dan keputusan rapat. Peserta mendapat notifikasi saat notulen terbit.' },
    ],
  },
  {
    id: 'lapor', judul: 'Laporan bidang', ket: 'Menyampaikan dan menindaklanjuti laporan', ikon: PhMegaphone, warna: 'laporan',
    syarat: (s) => s.tingkat('lapor_bidang') >= 1, utama: () => false,
    langkah: [
      { rute: '/lapor/saya', sasaran: tab('saya'), judul: 'Laporan saya', isi: 'Sampaikan laporan (kerusakan, kejadian, usulan) kepada bidang terkait dengan tombol bulat, lengkap dengan foto.' },
      { rute: '/lapor/masuk', sasaran: tab('masuk'), judul: 'Masuk', isi: 'Bagi bidang penerima: laporan yang perlu ditindaklanjuti. Ubah statusnya hingga selesai; pelapor mendapat notifikasi.' },
    ],
  },
  // ---------------------------------------------------------------- Pimpinan dan admin
  {
    id: 'pimpinan', judul: 'Pimpinan', ket: 'Layar Pantauan, persetujuan, pelaporan', ikon: PhCrown, warna: 'pegawai',
    syarat: (s) => s.isAdmin || !!s.tugas?.pimpinan || s.tingkat('pantauan') >= 1,
    langkah: [
      { rute: '/', sasaran: t('pantauan'), judul: 'Layar Pantauan', isi: 'Slide statistik langsung (santri, pegawai, komposisi pegawai per bidang dan status, tahfizh, asrama, klinik, security, dan lainnya) untuk dipresentasikan atau ditampilkan di SmartTV.' },
      { sasaran: '#judul-untuk-anda', judul: 'Menunggu keputusan', isi: 'Surat, pengajuan, dan dokumen yang menunggu tanda tangan atau keputusan Anda tampil di sini dan di notifikasi.' },
      { rute: '/rekap/harian', sasaran: tab('harian'), judul: 'Presensi harian', isi: 'Laporan presensi pegawai per tanggal, siap dicetak atau diekspor ke Excel.' },
      { rute: '/rekap/fungsional', sasaran: tab('fungsional'), judul: 'Laporan fungsional', isi: 'Laporan kerja wali kelas, guru, musyrif, muhaffizh, dan petugas lain untuk periode apa pun.' },
      { rute: '/rekap/kinerja', sasaran: tab('kinerja'), judul: 'Kinerja bidang', isi: 'Indikator kinerja setiap bidang: kehadiran, jurnal, layanan, dan predikatnya.' },
    ],
  },
  {
    id: 'admin', judul: 'Admin dan superadmin', ket: 'Data pegawai, verifikasi, verval, hak akses, setelan', ikon: PhShieldCheck, warna: 'hakakses',
    syarat: (s) => s.isAdmin,
    langkah: [
      { rute: '/verval-presensi', sasaran: TAB, judul: 'Verval Presensi', isi: 'Mulai hari dengan memeriksa presensi di luar area dan pengajuan perubahan presensi, lalu setujui atau tolak.' },
      { rute: '/pegawai', sasaran: TAB, judul: 'Data Pegawai', isi: 'Kelola data pegawai, tim kerja, dan cetak kartu. Impor dari Excel tersedia di bagian atas.' },
      { rute: '/atur-presensi', sasaran: TAB, judul: 'Penjadwalan', isi: 'Titik GPS dan radiusnya, pola kerja, sesi, dan jadwal setiap jabatan.' },
      { rute: '/hak-akses', sasaran: TAB, judul: 'Hak Akses', isi: 'Khusus superadmin: atur setiap menu per jabatan, bidang, atau individu (Tidak ada, Lihat, Input/ubah, Kelola).' },
      { rute: '/pengaturan', sasaran: TAB, judul: 'Setelan', isi: 'Khusus superadmin: identitas lembaga dan tema bawaan, kalender, logo, kop, penanda tangan, penomoran, template WA, dan integrasi.' },
    ],
  },
  {
    id: 'santri', judul: 'Data santri', ket: 'Pencarian, Rekam Kesantrian, kelengkapan data', ikon: PhStudent, warna: 'santri',
    syarat: (s) => s.tingkat('data_santri') >= 1 || s.isAdmin, utama: (s) => s.isAdmin,
    langkah: [
      { rute: '/santri', sasaran: 'main input[type="search"], main .isian', judul: 'Data Santri', isi: 'Cari santri menurut nama atau NIS, saring per kelas, kamar, atau status, lalu ketuk untuk melihat Rekam Kesantrian.' },
      { judul: 'Rekam Kesantrian', isi: 'Satu halaman berisi kehadiran, nilai, hafalan, kesehatan, kedisiplinan, perizinan, dan prestasi santri.' },
    ],
  },
]

/** Tur yang ditawarkan kepada akun ini. */
export const turUntuk = (sesi) => DAFTAR_TUR.filter((x) => { try { return x.syarat(sesi) } catch { return false } })
/** Tur yang dijalankan otomatis (berurutan) bagi akun ini. */
export const turUtama = (sesi) => turUntuk(sesi).filter((x) => { try { return x.utama ? x.utama(sesi) : true } catch { return false } })

<!-- SIMKA PRO | src/pages/beranda/DasborAdmin.vue | v1.18 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  PhUsersThree, PhHourglass, PhUserCircleDashed, PhGenderMale, PhGenderFemale, PhPulse,
  PhUserCheck, PhPrinter, PhLightning, PhCaretRight, PhSealCheck, PhChartBar,
  PhFileText, PhCalendarCheck, PhFolderOpen,
} from '@phosphor-icons/vue'
import { useStatistik } from '@/stores/statistik'
import { usePegawai } from '@/stores/pegawai'
import { formatPendek } from '@/lib/tanggal'
import Sapaan from './Sapaan.vue'
import BannerBeranda from '@/components/BannerBeranda.vue'
import MenuUtama from '@/components/MenuUtama.vue'
import TombolPantauan from '@/components/TombolPantauan.vue'
import { PhSparkle } from '@phosphor-icons/vue'
import GrafikPeriodik from './GrafikPeriodik.vue'
import RingkasanPribadi from './RingkasanPribadi.vue'
import { useBeranda } from '@/stores/beranda'
import IndikatorLangsung from './IndikatorLangsung.vue'
import SebaranBidang from './SebaranBidang.vue'
import TugasHariIni from '@/components/TugasHariIni.vue'
import AksiCepat from './AksiCepat.vue'
import KartuStatistik from '@/components/KartuStatistik.vue'
import KartuPenilaianBeranda from '@/components/KartuPenilaianBeranda.vue'
import TombolAksi from '@/components/TombolAksi.vue'
import LembarBawah from '@/components/LembarBawah.vue'

const stat = useStatistik(); const br = useBeranda(); const peg = usePegawai()
const d = computed(() => stat.data || {}); const ch = computed(() => stat.berubah)
const menunggu = computed(() => peg.daftar.filter((p) => p.status_akun === 'menunggu'))
const lembar = ref(false)
onMounted(() => { if (!peg.daftar.length) peg.muat() })
const AKSI = [
  { label: 'Verval jurnal', ket: 'Kegiatan jurnal yang ditulis pegawai', ikon: PhSealCheck, warna: 'verval', ke: '/jurnal/verval' },
  { label: 'Semua pengajuan', ket: 'Izin, sakit, cuti, dinas luar', ikon: PhFileText, warna: 'pengajuan', ke: '/pengajuan?tab=semua' },
  { label: 'Agenda dan pengingat', ket: 'Kalender pondok dan undangan', ikon: PhCalendarCheck, warna: 'agenda', ke: '/agenda' },
  { label: 'Kirim berkas pegawai', ket: 'Info, formulir, surat, SK', ikon: PhFolderOpen, warna: 'berkas', ke: '/berkas' },
  { label: 'Verval presensi', ket: 'Presensi luar area, izin sesi, kecurigaan', ikon: PhSealCheck, warna: 'verval', ke: '/verval-presensi' },
  { label: 'Rekap presensi', ket: 'Harian dan bulanan, cetak F4 dan Excel', ikon: PhChartBar, warna: 'rekap', ke: '/rekap' },
  { label: 'Verifikasi akun', ket: 'Periksa pendaftaran pegawai baru', ikon: PhUserCheck, warna: 'verifikasi', ke: '/verifikasi' },
  { label: 'Data pegawai', ket: 'Lihat, cari, dan cetak data', ikon: PhUsersThree, warna: 'pegawai', ke: '/pegawai' },
  { label: 'Cetak daftar pegawai', ket: 'Dokumen F4 dengan kop pondok', ikon: PhPrinter, warna: 'laporan', ke: '/pegawai' },
]
</script>
<template>
  <div class="space-y-5 lg:space-y-6">
    <Sapaan :keterangan="d.menunggu_verifikasi ? `Ada ${d.menunggu_verifikasi} pendaftaran pegawai yang menunggu verifikasi Anda.` : 'Tidak ada pendaftaran yang menunggu verifikasi.'" />
    <TombolPantauan data-tur="pantauan" />
    <BannerBeranda />
    <MenuUtama />
    <TugasHariIni data-tur="tugas-hari-ini" />

    <!-- Untuk Anda: tetap tersusun di atas (akses cepat), tidak masuk slider -->
    <section v-if="br.data?.pribadi" class="space-y-3" aria-labelledby="judul-untuk-anda">
      <h2 id="judul-untuk-anda" class="judul-bagian flex items-center gap-2 px-1"><PhSparkle :size="20" weight="duotone" class="text-utama" /> Untuk Anda</h2>
      <RingkasanPribadi :d="br.data.pribadi" />
    </section>

    <!-- Grafik periodik (kartu statistik harian presensi, administrasi, santri, tahfizh, dll. ada di Layar Pantauan) -->
    <GrafikPeriodik />
    <!-- 14.38.7: kartu Penilaian, kendali/ringkasan pegawai, sebaran per bidang, status kepegawaian, kesehatan layanan, dan akses
         cepat dihapus dari beranda (tersedia di menu terkait, Layar Pantauan, dan Setelan → Integrasi). Aksi cepat tetap lewat tombol. -->

    <TombolAksi label="Aksi cepat" :ikon="PhLightning" @klik="lembar = true" />
    <LembarBawah v-model="lembar" judul="Aksi cepat"><AksiCepat :daftar="AKSI" @pilih="lembar = false" /></LembarBawah>
  </div>
</template>

<!-- SIMKA PRO | src/pages/beranda/DasborSuperadmin.vue | v1.17 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
import { ref, computed } from 'vue'
import {
  PhUsersThree, PhUserCheck, PhHourglass, PhUserCircleDashed, PhKey, PhTreeStructure, PhCloudArrowUp,
  PhPulse, PhGearSix, PhPrinter, PhLightning, PhHeartbeat, PhWarningCircle, PhCheckCircle, PhChartBar, PhMapPinArea,
  PhFileText, PhCalendarCheck, PhFolderOpen, PhSealCheck,
} from '@phosphor-icons/vue'
import { useStatistik } from '@/stores/statistik'
import { formatRelatif, formatWaktu } from '@/lib/tanggal'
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

const stat = useStatistik(); const br = useBeranda()
const d = computed(() => stat.data || {})
const ch = computed(() => stat.berubah)
const lembar = ref(false)

const STATUS = [
  { k: 'tetap', label: 'Tetap', w: 'presensi' }, { k: 'kontrak', label: 'Kontrak', w: 'pegawai' },
  { k: 'honorer', label: 'Honorer', w: 'tahfizh' }, { k: 'belum_diisi', label: 'Belum diisi', w: 'hakakses' },
]
const totalStatus = computed(() => Object.values(d.value.per_status || {}).reduce((a, b) => a + b, 0) || 1)
const jamHeartbeat = computed(() => d.value.heartbeat_terakhir ? (Date.now() - new Date(d.value.heartbeat_terakhir)) / 3600000 : null)
const layananSehat = computed(() => jamHeartbeat.value !== null && jamHeartbeat.value < 30 && !d.value.berkas_gagal)

const AKSI = [
  { label: 'Verval jurnal', ket: 'Kegiatan jurnal yang ditulis pegawai', ikon: PhSealCheck, warna: 'verval', ke: '/jurnal/verval' },
  { label: 'Semua pengajuan', ket: 'Izin, sakit, cuti, dinas luar', ikon: PhFileText, warna: 'pengajuan', ke: '/pengajuan?tab=semua' },
  { label: 'Agenda dan pengingat', ket: 'Kalender pondok dan undangan', ikon: PhCalendarCheck, warna: 'agenda', ke: '/agenda' },
  { label: 'Kirim berkas pegawai', ket: 'Info, formulir, surat, SK', ikon: PhFolderOpen, warna: 'berkas', ke: '/berkas' },
  { label: 'Rekap presensi', ket: 'Harian dan bulanan, cetak F4 dan Excel', ikon: PhChartBar, warna: 'rekap', ke: '/rekap' },
  { label: 'Pengaturan presensi', ket: 'Titik GPS, pola sesi, jadwal', ikon: PhMapPinArea, warna: 'aturpresensi', ke: '/atur-presensi' },
  { label: 'Pengaturan lembaga', ket: 'Identitas, kalender, kop, penanda tangan', ikon: PhGearSix, warna: 'pengaturan', ke: '/pengaturan' },
  { label: 'Hak akses fitur', ket: 'Per jabatan, bidang, dan individu', ikon: PhKey, warna: 'hakakses', ke: '/hak-akses' },
  { label: 'Struktur organisasi', ket: 'Bidang, unit, dan jabatan', ikon: PhTreeStructure, warna: 'sistem', ke: '/organisasi' },
  { label: 'Cetak daftar pegawai', ket: 'Dokumen F4 dengan kop pondok', ikon: PhPrinter, warna: 'laporan', ke: '/pegawai' },
]
</script>
<template>
  <div class="space-y-5 lg:space-y-6">
    <Sapaan keterangan="Anda memegang kendali penuh atas data dan pengaturan sistem SIMKA PRO." />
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

<!-- SIMKA PRO | src/pages/beranda/DasborSuperadmin.vue | v1.18 | 14.38.18: perapian: kode tak terpakai dihapus | 17/12/2026 -->
<script setup>
import { ref } from 'vue'
import { PhKey, PhTreeStructure, PhGearSix, PhPrinter, PhLightning, PhChartBar, PhMapPinArea, PhFileText, PhCalendarCheck, PhFolderOpen, PhSealCheck } from '@phosphor-icons/vue'
import Sapaan from './Sapaan.vue'
import BannerBeranda from '@/components/BannerBeranda.vue'
import MenuUtama from '@/components/MenuUtama.vue'
import TombolPantauan from '@/components/TombolPantauan.vue'
import { PhSparkle } from '@phosphor-icons/vue'
import GrafikPeriodik from './GrafikPeriodik.vue'
import RingkasanPribadi from './RingkasanPribadi.vue'
import { useBeranda } from '@/stores/beranda'
import TugasHariIni from '@/components/TugasHariIni.vue'
import AksiCepat from './AksiCepat.vue'
import TombolAksi from '@/components/TombolAksi.vue'
import LembarBawah from '@/components/LembarBawah.vue'

const br = useBeranda()
const lembar = ref(false)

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

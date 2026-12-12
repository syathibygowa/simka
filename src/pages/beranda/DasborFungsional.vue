<!-- SIMKA PRO | src/pages/beranda/DasborFungsional.vue | v1.10 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// Beranda pegawai fungsional (wali kelas, guru mapel, musyrif, muhaffizh, pembina, medis, security, staf, dll.),
// yaitu semua pegawai di luar pimpinan tinggi, admin, dan superadmin. Tanpa kartu statistik (hasil evaluasi pondok).
// 14.38.4 (redesain): kepala bertema + pencarian menu, kartu presensi, banner pengumuman/agenda, Menu Utama geser 3 × 4,
// lalu "Perlu Anda selesaikan" (tugas hari ini, penilaian) dan "Untuk Anda".
import { PhSparkle } from '@phosphor-icons/vue'
import { useBeranda } from '@/stores/beranda'
import Sapaan from './Sapaan.vue'
import TombolPantauan from '@/components/TombolPantauan.vue'
import RingkasanPribadi from './RingkasanPribadi.vue'
import TugasPenilaianBeranda from '@/components/TugasPenilaianBeranda.vue'
import TugasHariIni from '@/components/TugasHariIni.vue'
import AksiWajib from '@/components/AksiWajib.vue'
import KartuPresensiBeranda from '@/components/KartuPresensiBeranda.vue'
import BannerBeranda from '@/components/BannerBeranda.vue'
import MenuUtama from '@/components/MenuUtama.vue'

const br = useBeranda()
</script>
<template>
  <div class="space-y-5 lg:space-y-6">
    <Sapaan><KartuPresensiBeranda /></Sapaan>
    <BannerBeranda />
    <MenuUtama />
    <TombolPantauan data-tur="pantauan" />

    <AksiWajib data-tur="aksi-wajib" />
    <TugasHariIni data-tur="tugas-hari-ini" />

    <!-- Untuk Anda -->
    <section class="space-y-3" aria-labelledby="judul-untuk-anda">
      <h2 id="judul-untuk-anda" class="judul-bagian flex items-center gap-2 px-1"><PhSparkle :size="20" weight="duotone" class="text-utama" /> Untuk Anda</h2>
      <TugasPenilaianBeranda />
      <RingkasanPribadi v-if="br.data?.pribadi" :d="br.data.pribadi" />
      <div v-else class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-hidden="true">
        <div v-for="i in 4" :key="i" class="kartu h-36 animate-pulse bg-permukaan2" />
      </div>
    </section>
  </div>
</template>

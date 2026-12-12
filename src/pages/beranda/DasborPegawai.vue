<!-- SIMKA PRO | src/pages/beranda/DasborPegawai.vue | v1.23 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
import KartuPersuratanBeranda from '@/components/KartuPersuratanBeranda.vue'
import KartuSantriBeranda from '@/components/KartuSantriBeranda.vue'
import KartuTahfizhBeranda from '@/components/KartuTahfizhBeranda.vue'
import KartuPenilaianBeranda from '@/components/KartuPenilaianBeranda.vue'
import KartuLayananBeranda from '@/components/KartuLayananBeranda.vue'
import KartuSecurityBeranda from '@/components/KartuSecurityBeranda.vue'
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotifikasi } from '@/stores/notifikasi'
import { useSesi } from '@/stores/sesi'
import Sapaan from './Sapaan.vue'
import KartuPresensiBeranda from '@/components/KartuPresensiBeranda.vue'
import BannerBeranda from '@/components/BannerBeranda.vue'
import MenuUtama from '@/components/MenuUtama.vue'
import TombolPantauan from '@/components/TombolPantauan.vue'
import { PhSparkle } from '@phosphor-icons/vue'
import SliderStatistik from '@/components/SliderStatistik.vue'
import { panelBeranda } from '@/lib/panelBeranda'
import RingkasanPribadi from './RingkasanPribadi.vue'
import RingkasanPimpinan from './RingkasanPimpinan.vue'
import IndikatorLangsung from './IndikatorLangsung.vue'
import { useBeranda } from '@/stores/beranda'
import ItemNotifikasi from '@/components/ItemNotifikasi.vue'
import TugasHariIni from '@/components/TugasHariIni.vue'
import AksiWajib from '@/components/AksiWajib.vue'
import GrafikPeriodik from './GrafikPeriodik.vue'

const PANEL = panelBeranda(['pimpinan', 'santri', 'tahfizh', 'penilaian', 'layanan', 'surat', 'security'])
const notif = useNotifikasi(); const sesi = useSesi(); const router = useRouter(); const br = useBeranda()
// Ringkasan presensi hari ini pada kartu sapaan
// Pimpinan (berhak Layar Pantauan): slider kartu diganti grafik periodik; kartu statistik ada di Layar Pantauan
const pimpinan = computed(() => sesi.isAdmin || sesi.tingkat('pantauan') >= 1)
</script>
<template>
  <div class="space-y-5 lg:space-y-6">
    <Sapaan><KartuPresensiBeranda /></Sapaan>
    <TombolPantauan data-tur="pantauan" />
    <BannerBeranda />
    <MenuUtama />

    <AksiWajib data-tur="aksi-wajib" />
    <TugasHariIni data-tur="tugas-hari-ini" />
    <!-- Untuk Anda: tetap tersusun di atas (akses cepat), tidak masuk slider -->
    <section v-if="br.data?.pribadi" class="space-y-3" aria-labelledby="judul-untuk-anda">
      <h2 id="judul-untuk-anda" class="judul-bagian flex items-center gap-2 px-1"><PhSparkle :size="20" weight="duotone" class="text-utama" /> Untuk Anda</h2>
      <RingkasanPribadi :d="br.data.pribadi" />
    </section>

    <template v-if="pimpinan">
      <GrafikPeriodik />
      <section v-if="br.data?.pimpinan" class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="judul-bagian">Unit yang Anda pimpin</h2><IndikatorLangsung :waktu="br.diperbarui" /></div>
        <RingkasanPimpinan :d="br.data.pimpinan" />
      </section>
      <KartuPenilaianBeranda />
    </template>
    <SliderStatistik v-else :panel="PANEL" simpan="simka.beranda.pimpinan">
      <template #pimpinan>
        <template v-if="br.data?.pimpinan">
          <div class="flex flex-wrap items-center justify-between gap-2"><h2 class="judul-bagian">Unit yang Anda pimpin</h2><IndikatorLangsung :waktu="br.diperbarui" /></div>
          <RingkasanPimpinan :d="br.data.pimpinan" />
        </template>
      </template>
      <!-- Pimpinan pemegang hak data santri: kartu statistik santri langsung -->
      <template #santri><KartuSantriBeranda v-if="sesi.tingkat('data_santri') >= 1" /></template>
      <template #tahfizh><KartuTahfizhBeranda v-if="sesi.kelompokSaya.some((k) => k.jenis === 'halaqah') || sesi.tingkat('tahfizh') >= 1 || sesi.tingkat('data_santri') >= 1" /></template>
      <template #penilaian><KartuPenilaianBeranda /></template>
      <template #layanan><KartuLayananBeranda /></template>
      <template #surat><KartuPersuratanBeranda /></template>
      <template #security><KartuSecurityBeranda /></template>
    </SliderStatistik>

    <div class="grid gap-4 lg:gap-6">
      <section class="kartu p-3 sm:p-4">
        <div class="mb-1 flex items-center justify-between px-2">
          <h2 class="judul-bagian">Notifikasi terbaru</h2>
          <router-link to="/notifikasi" class="tombol-teks h-9 min-h-0 text-sm">Lihat semua</router-link>
        </div>
        <ul class="space-y-1">
          <ItemNotifikasi v-for="n in notif.terbaru" :key="n.id" :n="n" ringkas />
          <li v-if="!notif.daftar.length" class="py-8 text-center text-sm text-teks3">Belum ada notifikasi.</li>
        </ul>
      </section>
    </div>
    <!-- Tombol Presensi kini di tengah navigasi bawah (HP) dan di menu samping (desktop) -->
  </div>
</template>

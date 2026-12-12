<!-- SIMKA PRO | src/components/cetak/rapor/TtdRapor.vue | v1.1 | 14.38.10: Orang Tua/Wali tanpa "Mengetahui," dan garis nama tanpa kurung | 12/12/2026 -->
<script setup>
// Tanda tangan rapor (seragam): orang tua/wali di kiri, wali kelas/muhaffizh di kanan (dengan tempat dan tanggal),
// kepala ("Mengetahui,") di tengah bawah. Tanda tangan basah.
// 14.38.10: kolom Orang Tua/Wali tanpa "Mengetahui," (yang mengetahui hanya kepala sekolah) dan tempat nama berupa
// titik-titik tanpa kurung agar nama orang tua yang panjang dapat ditulis tangan.
import { computed } from 'vue'
import { formatPanjang } from '@/lib/tanggal'
const props = defineProps({
  kanan: { type: Object, required: true },   // { jabatan, nama, niy }
  tengah: { type: Object, default: null },   // { jabatan, nama, niy }
  kiri: { type: Object, default: () => ({ jabatan: 'Orang Tua/Wali', nama: '' }) },
  tempat: { type: String, default: 'Gowa' }, tanggal: String,
})
const ortu = computed(() => /orang\s*tua|wali santri/i.test(props.kiri?.jabatan || ''))
const KOSONG = '.................................'
</script>
<template>
  <section class="ttd-rapor">
    <div class="baris">
      <div><p>{{ kiri.pengantar ?? (ortu ? '\u00a0' : 'Mengetahui,') }}</p><p>{{ kiri.jabatan }}</p><div class="ruang" /><p :class="kiri.nama && 'nama'">{{ kiri.nama || KOSONG }}</p></div>
      <div><p>{{ tempat }}, {{ formatPanjang(tanggal || new Date()) }}</p><p>{{ kanan.jabatan }}</p><div class="ruang" /><p class="nama">{{ kanan.nama || KOSONG }}</p><p v-if="kanan.niy">NIY. {{ kanan.niy }}</p></div>
    </div>
    <div v-if="tengah" class="tengah"><p>Mengetahui,</p><p>{{ tengah.jabatan }}</p><div class="ruang" /><p class="nama">{{ tengah.nama || KOSONG }}</p><p v-if="tengah.niy">NIY. {{ tengah.niy }}</p></div>
  </section>
</template>

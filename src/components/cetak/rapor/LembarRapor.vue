<!-- SIMKA PRO | src/components/cetak/rapor/LembarRapor.vue | v1.7 | 14.38.14: tanda air logo rapor dari Ketentuan rapor | 16/12/2026 -->
<script setup>
// Pratinjau dan cetak dokumen BERHALAMAN BANYAK (rapor per santri, sampul, leger). Isi berupa beberapa <HalRapor>;
// setiap HalRapor dimulai pada halaman baru dan kepalanya (kop + identitas) berulang di setiap halaman lanjutan.
// Kertas F4 215 × 330 mm (mendatar 330 × 215 mm), margin 2 cm.
// 14.38.14: tandaAir = ketentuan rapor (tanda_air, tanda_air_logo, tanda_air_opasitas, tanda_air_ukuran); logo samar
// di tengah setiap halaman pada pratinjau, PDF, dan cetak (styles/cetak.css).
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useLembaga } from '@/stores/lembaga'
import { namaBerkas as susunNama, pasangJudul, lepasJudul } from '@/lib/namaBerkas'
import { usePratinjauBerhalaman } from '@/lib/halamanPratinjau'
import BilahPratinjau from '../BilahPratinjau.vue'
import logoLokal from '@/assets/logo-pondok.png'

const lembaga = useLembaga(); lembaga.muat()
const pratinjau = defineModel('pratinjau', { type: Boolean, default: false })
const props = defineProps({ judul: String, keterangan: String, mendatar: Boolean, namaBerkas: String, tandaAir: { type: Object, default: null } })
const air = computed(() => {
  const k = props.tandaAir; if (!k?.tanda_air) return null
  return { url: lembaga.urlLogo(k.tanda_air_logo || 'logo:pondok') || logoLokal, op: Number(k.tanda_air_opasitas || 0.07), uk: Number(k.tanda_air_ukuran || 120) }
})
const gayaAir = computed(() => (air.value ? { '--air-url': `url("${air.value.url}")`, '--air-op': air.value.op, '--air-uk': `${air.value.uk}mm` } : null))
let dipasang = false
const nama = () => props.namaBerkas || susunNama(props.judul, props.keterangan)
const skala = ref(1) // diatur BilahPratinjau
const esc = (e) => e.key === 'Escape' && (pratinjau.value = false)
watch(pratinjau, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  if (v) { addEventListener('keydown', esc); pasangJudul(nama()); dipasang = true } else { removeEventListener('keydown', esc); if (dipasang) { lepasJudul(); dipasang = false } }
}, { immediate: true })
onBeforeUnmount(() => { document.body.style.overflow = ''; removeEventListener('keydown', esc); if (dipasang) lepasJudul() })
const cetak = () => window.print()
// Pratinjau berhalaman: lembar asli disembunyikan, yang tampil bingkai F4 hasil pemenggalan (kop + identitas berulang)
const sumber = ref(null); const tujuan = ref(null)
const { jumlah: jumlahHal, gagal: halGagal } = usePratinjauBerhalaman(pratinjau, sumber, tujuan)
</script>
<template>
  <Teleport to="body">
    <div v-if="pratinjau" class="cetak-saja tampil munculan" role="dialog" aria-modal="true" :aria-label="'Pratinjau ' + judul">
      <BilahPratinjau v-model:skala="skala" :judul="judul" :nama-berkas="nama()" :mendatar="mendatar" :siap="!!jumlahHal || halGagal"
        :wadah="() => (halGagal ? sumber : tujuan)" @cetak="cetak" @tutup="pratinjau = false"><slot name="alat" /></BilahPratinjau>
      <div :class="['gulir-munculan', air && 'ada-tanda-air']" :style="gayaAir">
        <div ref="tujuan" class="tumpuk-halaman layar-saja" :style="{ '--skala': skala }" />
        <div ref="sumber" :class="['tumpuk-rapor', mendatar && 'mendatar', !halGagal && 'sumber-halaman']" :style="halGagal ? { zoom: skala } : null">
          <img v-if="air" class="tanda-air-rapor" :src="air.url" alt="" aria-hidden="true" /><slot /></div>
      </div>
    </div>
  </Teleport>
</template>
<style>
@media screen {
  .munculan { position: fixed; inset: 0; z-index: 80; display: flex !important; flex-direction: column; background: rgba(20, 12, 14, .82); }
  .gulir-munculan { flex: 1; overflow: auto; padding: 16px; position: relative; }
  .tumpuk-rapor .hal-rapor { margin: 0 auto 16px; }
  .tumpuk-rapor.mendatar .hal-rapor { width: 330mm; min-height: 215mm; }
}
@media print {
  .munculan { position: static !important; background: none !important; }
  .gulir-munculan { padding: 0 !important; overflow: visible !important; }
  .tumpuk-rapor { zoom: 1 !important; }
  .tumpuk-rapor .hal-rapor { break-after: page; }
  .tumpuk-rapor .hal-rapor:last-child { break-after: auto; }
  .tumpuk-rapor.mendatar .hal-rapor { page: mendatar; }
}
@page mendatar { size: 330mm 215mm; margin: 20mm; }

/* Tata rapor */
.hal-rapor table.tata-rapor { width: 100%; border-collapse: collapse; }
.hal-rapor table.tata-rapor > thead { display: table-header-group; }
.hal-rapor table.tata-rapor > thead > tr > td, .hal-rapor table.tata-rapor > tbody > tr > td { padding: 0; border: 0; }
.hal-rapor .kepala-rapor { margin: 6pt 0 8pt; }
.hal-rapor table.identitas { width: 100%; border-collapse: collapse; font-size: 10pt; }
.hal-rapor table.identitas td { padding: 0.5pt 2pt; vertical-align: top; border: 0; }
.hal-rapor .judul-rapor { margin: 4pt 0 5pt; text-align: center; font-size: 12pt; font-weight: 700; text-transform: uppercase; }
.hal-rapor .sub-rapor { margin: 5pt 0 2pt; font-size: 10.5pt; font-weight: 700; }
.hal-rapor table.tabel { font-size: 9.5pt; }
.hal-rapor table.tabel td.kelompok { font-weight: 700; }
.hal-rapor table.tabel th { background: #E8EEF6; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.hal-rapor .kotak { border: .5pt solid #000; padding: 4pt 6pt; font-size: 10pt; min-height: 10mm; text-align: justify; }
.hal-rapor .ttd-rapor { margin-top: 8pt; break-inside: avoid; font-size: 10pt; line-height: 1.25; text-align: center; }
.hal-rapor .ttd-rapor .baris { display: grid; grid-template-columns: 1fr 1fr; column-gap: 20mm; }
.hal-rapor .ttd-rapor .ruang { height: 14mm; }
.hal-rapor .ttd { margin-top: 8pt; }
.hal-rapor .ttd .ruang { height: 17mm; }
.hal-rapor.mendatar .ttd { margin-top: 4pt; }
.hal-rapor.mendatar .ttd .ruang { height: 13mm; }
.hal-rapor .ttd-rapor .nama { font-weight: 700; text-decoration: underline; }
/* Kepala di tengah bawah, sedikit naik agar ringkas */
.hal-rapor .ttd-rapor .tengah { width: 50%; margin: -4mm auto 0; }
.hal-rapor table.tabel.padat { font-size: 9pt; }
.hal-rapor table.tabel.padat th, .hal-rapor table.tabel.padat td { padding: 1.2pt 4pt; }
.hal-rapor .sampul { min-height: 285mm; display: flex; flex-direction: column; align-items: center; text-align: center; }
.hal-rapor .rata-kanan { text-align: right; }
</style>

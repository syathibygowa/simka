<!-- SIMKA PRO | src/components/cetak/BilahPratinjau.vue | v1.1 | 14.38.15: peringatan bila gambar luar tidak dapat dimasukkan ke PDF | 16/12/2026 -->
<script setup>
// Bilah atas jendela pratinjau cetak. Menentukan skala tampilan lembar F4:
//   Pas lebar   : lembar selebar layar (paling besar 100%) — bawaan, enak dibaca di HP
//   Satu halaman: satu halaman F4 utuh terlihat (pas tinggi layar)
//   − / +       : perkecil atau perbesar bertahap (25%–200%)
// Unduh PDF menyusun lembar-lembar pratinjau menjadi berkas PDF F4 (lib/unduhPdf.js).
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { PhPrinter, PhX, PhMagnifyingGlassMinus, PhMagnifyingGlassPlus, PhArrowsHorizontal, PhFrameCorners, PhFilePdf, PhCircleNotch } from '@phosphor-icons/vue'
import { unduhPdf } from '@/lib/unduhPdf'
import { useUI } from '@/stores/ui'

const props = defineProps({
  judul: { type: String, default: '' },
  namaBerkas: { type: String, default: '' },          // nama berkas PDF (bawaan: judul)
  mendatar: { type: Boolean, default: false },
  wadah: { type: Function, default: () => null },     // mengembalikan elemen berisi lembar pratinjau
  siap: { type: Boolean, default: true },             // false = halaman masih disusun
})
const emit = defineEmits(['cetak', 'tutup'])
const skala = defineModel('skala', { type: Number, default: 1 })
const ui = useUI()
const bilah = ref(null)
const mode = ref('lebar') // lebar | halaman | manual
const TAHAP = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2]
const MM = 96 / 25.4
const lebarPx = computed(() => (props.mendatar ? 330 : 215) * MM)
const tinggiPx = computed(() => (props.mendatar ? 215 : 330) * MM)
const persen = computed(() => Math.round(skala.value * 100))

function hitung() {
  const vw = window.innerWidth; const vh = window.innerHeight
  const pasLebar = Math.max(0.2, (vw - 32) / lebarPx.value)
  if (mode.value === 'lebar') skala.value = Math.min(1, pasLebar)
  else if (mode.value === 'halaman') {
    const tinggiBilah = bilah.value?.offsetHeight || 64
    skala.value = Math.max(0.15, Math.min(pasLebar, (vh - tinggiBilah - 32 - 26) / tinggiPx.value))
  }
}
const pilihMode = (m) => { mode.value = m; hitung() }
function ubah(arah) {
  const kini = skala.value
  const berikut = arah > 0 ? TAHAP.find((x) => x > kini + 0.001) : [...TAHAP].reverse().find((x) => x < kini - 0.001)
  if (berikut) { mode.value = 'manual'; skala.value = berikut }
}
const unduh = ref('')
async function pdf() {
  if (unduh.value) return
  unduh.value = 'Menyiapkan…'
  try {
    await nextTick()
    const h = await unduhPdf(props.wadah(), props.namaBerkas || props.judul, (i, n) => { unduh.value = n > 1 ? `${i}/${n}` : 'Menyusun…' })
    if (h?.gambarGagal) ui.toast('PDF diunduh, tetapi sebagian logo/tanda air tidak dapat dimuat dari situs asalnya. Gunakan Cetak → Simpan sebagai PDF, atau salin logo ke penyimpanan di Setelan → Logo.', 'info')
    else ui.toast('PDF diunduh.')
  } catch (e) { ui.toast('PDF gagal dibuat: ' + (e?.message || e), 'galat') } finally { unduh.value = '' }
}
watch(() => props.mendatar, hitung)
onMounted(() => { hitung(); addEventListener('resize', hitung) })
onBeforeUnmount(() => removeEventListener('resize', hitung))
</script>
<template>
  <div ref="bilah" class="bilah-munculan layar-saja flex-wrap lg:flex-nowrap">
    <p class="order-1 min-w-0 flex-1 truncate font-bold" :title="judul">{{ judul }}</p>
    <button type="button" class="tombol-tutup order-2 lg:order-last" aria-label="Tutup pratinjau" @click="emit('tutup')"><PhX :size="22" /></button>
    <div class="order-3 flex w-full items-center gap-1.5 lg:order-2 lg:w-auto">
      <div class="grup-alat" role="group" aria-label="Perbesaran tampilan">
        <button type="button" class="tombol-alat" aria-label="Perkecil" title="Perkecil" @click="ubah(-1)"><PhMagnifyingGlassMinus :size="20" /></button>
        <span class="persen" aria-live="polite">{{ persen }}%</span>
        <button type="button" class="tombol-alat" aria-label="Perbesar" title="Perbesar" @click="ubah(1)"><PhMagnifyingGlassPlus :size="20" /></button>
      </div>
      <div class="grup-alat" role="group" aria-label="Tata tampilan">
        <button type="button" :class="['tombol-alat', mode === 'lebar' && 'aktif']" :aria-pressed="mode === 'lebar'" title="Pas lebar layar" aria-label="Pas lebar layar" @click="pilihMode('lebar')"><PhArrowsHorizontal :size="20" /></button>
        <button type="button" :class="['tombol-alat', mode === 'halaman' && 'aktif']" :aria-pressed="mode === 'halaman'" title="Satu halaman penuh" aria-label="Satu halaman penuh" @click="pilihMode('halaman')"><PhFrameCorners :size="20" /></button>
      </div>
      <span class="flex-1" />
      <slot />
      <button type="button" class="tombol-pdf" :disabled="!!unduh || !siap" title="Unduh PDF" aria-label="Unduh PDF" @click="pdf">
        <PhCircleNotch v-if="unduh" :size="20" class="animate-spin" /><PhFilePdf v-else :size="20" weight="duotone" />
        <span :class="!unduh && 'hidden sm:inline'">{{ unduh || 'PDF' }}</span>
      </button>
      <button type="button" class="tombol-cetak" @click="emit('cetak')"><PhPrinter :size="20" weight="duotone" /> Cetak</button>
    </div>
  </div>
</template>
<style>
@media screen {
  .bilah-munculan { display: flex; align-items: center; gap: 8px; row-gap: 6px; padding: 8px 12px; padding-top: max(8px, env(safe-area-inset-top)); color: #fff; background: #2B1F22; }
  .bilah-munculan .tombol-cetak, .bilah-munculan .tombol-pdf { display: inline-flex; align-items: center; gap: 6px; min-height: 42px; padding: 0 12px; border-radius: 999px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }
  .bilah-munculan .tombol-cetak { background: rgb(var(--isi)); color: #fff; }
  .bilah-munculan .tombol-pdf { background: rgba(255, 255, 255, .12); color: #fff; }
  .bilah-munculan .tombol-pdf:disabled { opacity: .7; }
  .bilah-munculan .tombol-tutup { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 999px; color: #fff; flex-shrink: 0; }
  .bilah-munculan .tombol-tutup:hover, .bilah-munculan .tombol-alat:hover { background: rgba(255, 255, 255, .12); }
  .bilah-munculan .grup-alat { display: inline-flex; align-items: center; border-radius: 999px; background: rgba(255, 255, 255, .08); }
  .bilah-munculan .tombol-alat { display: grid; place-items: center; width: 38px; height: 38px; border-radius: 999px; color: #fff; }
  .bilah-munculan .tombol-alat.aktif { background: rgba(255, 255, 255, .9); color: #2B1F22; }
  .bilah-munculan .persen { min-width: 40px; text-align: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
}
</style>

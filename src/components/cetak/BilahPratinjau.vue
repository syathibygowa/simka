<!-- SIMKA PRO | src/components/cetak/BilahPratinjau.vue | v1.2 | 14.38.16: PDF memakai mesin cetak (Simpan sebagai PDF) agar sama persis dengan hasil cetak; nama berkas otomatis | 17/12/2026 -->
<script setup>
// Bilah atas jendela pratinjau cetak. Menentukan skala tampilan lembar F4:
//   Pas lebar   : lembar selebar layar (paling besar 100%) — bawaan, enak dibaca di HP
//   Satu halaman: satu halaman F4 utuh terlihat (pas tinggi layar)
//   − / +       : perkecil atau perbesar bertahap (25%–200%)
// PDF (14.38.16): membuka jendela cetak yang sama dengan tombol Cetak, dengan tujuan "Simpan sebagai PDF", sehingga hasilnya
// identik dengan hasil cetak (teks tajam dan dapat disalin). Judul halaman sementara diganti nama berkas agar nama PDF
// otomatis terisi. Petunjuk memilih "Simpan sebagai PDF" tampil sekali per peramban.
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { PhPrinter, PhX, PhMagnifyingGlassMinus, PhMagnifyingGlassPlus, PhArrowsHorizontal, PhFrameCorners, PhFilePdf } from '@phosphor-icons/vue'
import { useUI } from '@/stores/ui'

const props = defineProps({
  judul: { type: String, default: '' },
  namaBerkas: { type: String, default: '' },          // nama berkas PDF/cetak (bawaan: judul)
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
// ---------- Cetak dan PDF: mesin cetak peramban, nama berkas dari judul dokumen ----------
const namaPdf = computed(() => String(props.namaBerkas || props.judul || 'Dokumen SIMKA PRO').replace(/\.pdf$/i, '').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 120))
function cetakBernama() {
  const lama = document.title; document.title = namaPdf.value || lama
  const pulih = () => { document.title = lama; removeEventListener('afterprint', pulih) }
  addEventListener('afterprint', pulih); setTimeout(pulih, 60000)
  emit('cetak')
}
const KUNCI_PETUNJUK = 'simka.petunjuk.pdf'
async function pdf() {
  let sudah = false; try { sudah = !!localStorage.getItem(KUNCI_PETUNJUK) } catch { /* abaikan */ }
  if (!sudah) {
    const ok = await ui.konfirmasi({ judul: 'Unduh sebagai PDF', ya: 'Lanjutkan',
      pesan: 'Jendela cetak akan terbuka. Pada pilihan printer, pilih "Simpan sebagai PDF", lalu ketuk tombol unduh (ikon PDF) atau Simpan. Nama berkas sudah terisi otomatis. Hasilnya sama persis dengan hasil cetak.' })
    if (!ok) return
    try { localStorage.setItem(KUNCI_PETUNJUK, '1') } catch { /* abaikan */ }
  }
  cetakBernama()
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
      <button type="button" class="tombol-pdf" :disabled="!siap" title="Unduh PDF (Simpan sebagai PDF)" aria-label="Unduh PDF" @click="pdf">
        <PhFilePdf :size="20" weight="duotone" /><span class="hidden sm:inline">PDF</span>
      </button>
      <button type="button" class="tombol-cetak" @click="cetakBernama"><PhPrinter :size="20" weight="duotone" /> Cetak</button>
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

<!-- SIMKA PRO | src/components/TurPanduan.vue | v1.1 | 14.38.9: tur otomatis saat aplikasi dibuka, tombol Jangan tampilkan lagi, gulir tab ke sasaran | 12/12/2026 -->
<script setup>
// Menjalankan tur dari stores/tur.js: membuka rute langkah (bila ada), menunggu sasaran tampil, menggulirnya ke tengah,
// menyorotnya, dan menampilkan kartu penjelasan dengan Sebelumnya / Berikutnya / Lewati. Esc menutup, panah kiri/kanan berpindah.
// 14.38.9: sekali per pembukaan aplikasi (sessionStorage), di Beranda, tur utama yang belum selesai dimulai otomatis
// selama tur panduan aktif. Tab yang disorot digulir mendatar ke tengah bilah tab.
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { PhX, PhArrowLeft, PhArrowRight, PhCheck } from '@phosphor-icons/vue'
import { useTur } from '@/stores/tur'
import { useSesi } from '@/stores/sesi'

const tur = useTur(); const sesi = useSesi(); const router = useRouter(); const route = useRoute()
const kotak = ref(null) // { x, y, w, h } sasaran yang disorot, null = kartu di tengah
const kartu = ref(null); const posisi = ref({})
const memuat = ref(false)
const langkah = computed(() => tur.tur?.langkah[tur.langkah] || null)
const jumlah = computed(() => tur.tur?.langkah.length || 0)
let urutan = 0

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms))
function cariSasaran(sel) {
  if (!sel) return null
  for (const el of document.querySelectorAll(sel)) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') return el
  }
  return null
}
function ukur(el) {
  if (!el) { kotak.value = null; return }
  const r = el.getBoundingClientRect(); const p = 6
  const vw = window.innerWidth; const vh = window.innerHeight
  const x = Math.max(4, r.left - p); const y = Math.max(4, r.top - p)
  kotak.value = { x, y, w: Math.min(vw - 8, r.right + p) - x, h: Math.min(vh - 8, r.bottom + p) - y }
}
async function aturKartu() {
  await nextTick()
  const vw = window.innerWidth; const vh = window.innerHeight
  const lebar = Math.min(360, vw - 24); const tinggi = kartu.value?.offsetHeight || 220
  if (!kotak.value) { posisi.value = { left: (vw - lebar) / 2 + 'px', top: Math.max(16, (vh - tinggi) / 2) + 'px', width: lebar + 'px' }; return }
  const k = kotak.value
  let top = k.y + k.h + 12
  if (top + tinggi > vh - 12) top = k.y - tinggi - 12
  if (top < 12) top = Math.max(12, vh - tinggi - 12)
  const left = Math.min(Math.max(12, k.x + k.w / 2 - lebar / 2), vw - lebar - 12)
  posisi.value = { left: left + 'px', top: top + 'px', width: lebar + 'px' }
}
async function tampilkan() {
  const ke = ++urutan
  const l = langkah.value; if (!l) return
  memuat.value = true
  if (l.rute && route.path !== l.rute) { await router.push(l.rute).catch(() => {}); await tunggu(350) }
  let el = null
  for (let i = 0; i < 30 && ke === urutan; i++) { el = cariSasaran(l.sasaran); if (el || !l.sasaran) break; await tunggu(120) }
  if (ke !== urutan) return
  if (el && el.closest('.bilah-tab')) { el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); await tunggu(320) }
  if (el) {
    const r = el.getBoundingClientRect(); const posTetap = ['fixed', 'sticky'].includes(getComputedStyle(el).position) || el.closest('header, nav, aside')
    if (!posTetap && (r.top < 70 || r.bottom > window.innerHeight - 90)) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); await tunggu(380) }
  }
  if (ke !== urutan) return
  ukur(el); memuat.value = false; await aturKartu()
  kartu.value?.querySelector('[data-fokus]')?.focus({ preventScroll: true })
}
watch(() => [tur.berjalan, tur.langkah], () => { if (tur.berjalan) tampilkan(); else { kotak.value = null; urutan++ } })
// ---------- Tur otomatis: sekali setiap aplikasi dibuka ----------
const kunciOto = () => `simka.tur.oto.${sesi.pengguna?.id || ''}`
watch(() => [tur.dimuat, sesi.siap, sesi.pengguna?.id, route.path, sesi.wajibGantiSandi], () => {
  if (!tur.dimuat || !sesi.pengguna?.id || route.path !== '/' || sesi.wajibGantiSandi || !tur.aktif || tur.berjalan) return
  try { if (sessionStorage.getItem(kunciOto())) return; sessionStorage.setItem(kunciOto(), '1') } catch { return }
  setTimeout(() => { if (route.path === '/' && !document.querySelector('[role="dialog"][aria-modal="true"]')) tur.mulaiOtomatis() }, 1500)
}, { immediate: true })
function segarkan() { if (!tur.berjalan || memuat.value) return; ukur(cariSasaran(langkah.value?.sasaran)); aturKartu() }
function tombol(e) {
  if (!tur.berjalan) return
  if (e.key === 'Escape') tur.akhiri()
  else if (e.key === 'ArrowRight') tur.berikut()
  else if (e.key === 'ArrowLeft') tur.sebelum()
}
onMounted(() => { window.addEventListener('resize', segarkan); window.addEventListener('scroll', segarkan, true); window.addEventListener('keydown', tombol) })
onBeforeUnmount(() => { window.removeEventListener('resize', segarkan); window.removeEventListener('scroll', segarkan, true); window.removeEventListener('keydown', tombol) })
</script>
<template>
  <Teleport to="body">
    <div v-if="tur.berjalan && langkah" class="layar-saja fixed inset-0 z-[70]" role="dialog" aria-modal="true" :aria-label="`Tur panduan: ${tur.tur.judul}`">
      <!-- Lapisan gelap dengan lubang sorotan -->
      <div v-if="kotak" class="sorot pointer-events-none fixed rounded-2xl transition-all duration-300"
        :style="{ left: kotak.x + 'px', top: kotak.y + 'px', width: kotak.w + 'px', height: kotak.h + 'px' }" />
      <div v-else class="fixed inset-0 bg-black/60 transition-opacity" />
      <div class="fixed inset-0" @click.self="() => {}" />

      <div ref="kartu" :style="posisi" class="fixed rounded-[1.25rem] bg-permukaan p-4 text-teks shadow-apung ring-1 ring-garis transition-[top,left] duration-300" :class="memuat && 'opacity-0'">
        <div class="flex items-start gap-3">
          <span :class="['chip-ikon h-10 w-10 shrink-0 rounded-xl', 'w-' + tur.tur.warna]"><component :is="tur.tur.ikon" :size="22" weight="duotone" /></span>
          <div class="min-w-0 flex-1">
            <p class="text-[11px] font-bold uppercase tracking-wide text-teks3">{{ tur.tur.judul }} · {{ tur.langkah + 1 }} dari {{ jumlah }}</p>
            <h2 class="mt-0.5 text-base font-extrabold leading-snug">{{ langkah.judul }}</h2>
          </div>
          <button type="button" class="tombol-ikon -mr-2 -mt-2 h-10 w-10" aria-label="Tutup tur" @click="tur.akhiri()"><PhX :size="20" /></button>
        </div>
        <p class="mt-2 text-sm leading-relaxed text-teks2">{{ langkah.isi }}</p>
        <div class="mt-3 h-1 overflow-hidden rounded-full bg-permukaan2" aria-hidden="true">
          <div class="h-full rounded-full bg-isi transition-all" :style="{ width: ((tur.langkah + 1) / jumlah) * 100 + '%' }" />
        </div>
        <div class="mt-3 flex items-center gap-2">
          <button type="button" class="tombol-teks min-h-[40px] px-2 text-sm" @click="tur.akhiri()">Lewati</button>
          <span class="flex-1" />
          <button v-if="tur.langkah > 0" type="button" class="tombol-garis min-h-[40px] px-3 text-sm" @click="tur.sebelum()"><PhArrowLeft :size="18" /> Sebelumnya</button>
          <button type="button" data-fokus class="tombol-utama min-h-[40px] px-4 text-sm" @click="tur.berikut()">
            <template v-if="tur.langkah < jumlah - 1">Berikutnya <PhArrowRight :size="18" /></template>
            <template v-else><PhCheck :size="18" /> Selesai</template>
          </button>
        </div>
        <button v-if="tur.aktif" type="button" class="mt-2 w-full rounded-lg py-1.5 text-center text-xs font-semibold text-teks3 hover:bg-permukaan2" @click="tur.nonaktifkan()">
          Jangan tampilkan tur otomatis lagi
        </button>
      </div>
    </div>
  </Teleport>
</template>
<style scoped>
.sorot { box-shadow: 0 0 0 3px rgb(255 255 255 / .95), 0 0 0 9999px rgb(0 0 0 / .62); }
</style>

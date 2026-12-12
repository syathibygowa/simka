<!-- SIMKA PRO | src/components/BannerBeranda.vue | v1.1 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// Banner geser di Beranda dari data ringkasan beranda yang sudah dimuat (tanpa permintaan baru ke server):
// pengumuman terbaru, dua agenda terdekat, dan libur berikutnya. Berganti sendiri tiap 7 detik kecuali pengguna
// memilih gerak dikurangi atau sedang menyentuh banner.
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { PhMegaphone, PhPushPin, PhCalendarCheck, PhUmbrella, PhArrowRight } from '@phosphor-icons/vue'
import { useBeranda } from '@/stores/beranda'
import { formatHari, formatPanjang } from '@/lib/tanggal'

const br = useBeranda()
const jam = (v) => (v ? String(v).slice(0, 5).replace(':', '.') : '')
const slide = computed(() => {
  const d = br.data?.pribadi || {}; const s = []
  if (d.pengumuman_terbaru) s.push({ id: 'p' + d.pengumuman_terbaru.id, w: 'pengumuman', ikon: d.pengumuman_terbaru.penting ? PhPushPin : PhMegaphone,
    kategori: d.pengumuman_terbaru.penting ? 'Pengumuman penting' : 'Pengumuman', judul: d.pengumuman_terbaru.judul,
    ket: d.pengumuman_belum ? `${d.pengumuman_belum} pengumuman belum Anda baca` : 'Ketuk untuk membaca', ke: `/pengumuman/${d.pengumuman_terbaru.id}` })
  for (const a of (d.agenda || []).slice(0, 2)) s.push({ id: 'a' + a.id, w: 'agenda', ikon: PhCalendarCheck,
    kategori: `Agenda · ${formatHari(a.mulai)}`, judul: a.judul,
    ket: [a.jam_mulai && `pukul ${jam(a.jam_mulai)} WITA`, a.lokasi].filter(Boolean).join(' · ') || 'Lihat rincian agenda',
    ke: { path: `/agenda/${a.id}`, query: { tanggal: a.mulai } } })
  if (d.libur_berikut) s.push({ id: 'l', w: 'libursantri', ikon: PhUmbrella, kategori: 'Hari libur berikutnya', judul: d.libur_berikut.nama,
    ket: d.libur_berikut.selesai && d.libur_berikut.selesai !== d.libur_berikut.mulai ? `${formatPanjang(d.libur_berikut.mulai)} – ${formatPanjang(d.libur_berikut.selesai)}` : formatHari(d.libur_berikut.mulai),
    ke: '/agenda' })
  return s
})
const aktif = ref(0); const geser = ref(null)
let detak = null; let disentuh = false
const kurangiGerak = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
function keSlide(i, halus = true) {
  const el = geser.value; if (!el || !slide.value.length) return
  el.scrollTo({ left: i * el.clientWidth, behavior: halus ? 'smooth' : 'auto' })
}
function gulir() { const el = geser.value; if (el) aktif.value = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)) }
function mulai() {
  clearInterval(detak); if (kurangiGerak || slide.value.length < 2) return
  detak = setInterval(() => { if (!disentuh && document.visibilityState === 'visible') keSlide((aktif.value + 1) % slide.value.length) }, 7000)
}
onMounted(mulai)
watch(() => slide.value.length, mulai)
onBeforeUnmount(() => clearInterval(detak))
</script>
<template>
  <section v-if="slide.length" data-tur="banner" class="relative" aria-roledescription="carousel" aria-label="Pengumuman dan agenda">
    <div ref="geser" class="geser flex snap-x snap-mandatory overflow-x-auto rounded-[1.375rem]" @scroll.passive="gulir"
      @pointerdown="disentuh = true" @pointerup="disentuh = false" @pointerleave="disentuh = false">
      <router-link v-for="(s, i) in slide" :key="s.id" :to="s.ke" :class="['banner w-full shrink-0 snap-start p-4 sm:p-5', 'w-' + s.w]"
        :aria-label="`${s.kategori}: ${s.judul}`" :aria-hidden="i !== aktif ? 'true' : undefined" :tabindex="i === aktif ? 0 : -1">
        <span class="flex items-start gap-3">
          <span class="ikon-3d h-12 w-12 rounded-2xl"><component :is="s.ikon" :size="26" weight="duotone" /></span>
          <span class="min-w-0 flex-1">
            <span class="block text-xs font-bold" style="color: var(--c)">{{ s.kategori }}</span>
            <span class="mt-0.5 line-clamp-2 block text-[17px] font-extrabold leading-snug text-teks">{{ s.judul }}</span>
            <span class="mt-1 line-clamp-2 block text-sm text-teks2">{{ s.ket }}</span>
          </span>
        </span>
        <span class="mt-3 flex items-center justify-end">
          <span class="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-permukaan px-3 text-sm font-bold" style="color: var(--c)">Lihat detail <PhArrowRight :size="16" weight="bold" /></span>
        </span>
      </router-link>
    </div>
    <div v-if="slide.length > 1" class="absolute bottom-4 left-4 flex gap-1.5 sm:bottom-5 sm:left-5">
      <button v-for="(s, i) in slide" :key="s.id" type="button" class="grid h-6 place-items-center" :aria-label="`Tampilkan ${s.kategori}`" :aria-current="aktif === i ? 'true' : undefined" @click="keSlide(i)">
        <span :class="['block h-1.5 rounded-full transition-all', aktif === i ? 'w-5 bg-isi' : 'w-1.5 bg-teks3/35']" />
      </button>
    </div>
  </section>
</template>
<style scoped>
.geser { scrollbar-width: none; }
.geser::-webkit-scrollbar { display: none; }
.banner { background: linear-gradient(135deg, color-mix(in srgb, var(--c) 10%, rgb(var(--permukaan))) 0%, color-mix(in srgb, #E0A526 14%, rgb(var(--permukaan))) 100%);
  border: 1px solid color-mix(in srgb, var(--c) 18%, transparent); }
</style>

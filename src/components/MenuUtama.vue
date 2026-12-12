<!-- SIMKA PRO | src/components/MenuUtama.vue | v1.1 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// HP/tablet: halaman berisi 12 tombol (3 baris × 4 kolom), digeser kanan–kiri dengan titik penanda halaman.
// Desktop (≥ 1024 px): semua tombol dalam satu kisi. Daftar tombol dari lib/menuUtama.js (tupoksi + Hak Akses).
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useSesi } from '@/stores/sesi'
import { daftarMenuUtama } from '@/lib/menuUtama'

const sesi = useSesi()
const PER_HALAMAN = 12
const menu = computed(() => daftarMenuUtama(sesi))
const halaman = computed(() => {
  const h = []
  for (let i = 0; i < menu.value.length; i += PER_HALAMAN) h.push(menu.value.slice(i, i + PER_HALAMAN))
  return h
})
const aktif = ref(0)
const geser = ref(null)
const lebar = ref(typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches)
let mq = null
const ubahLebar = (e) => { lebar.value = e.matches }
onMounted(() => { mq = window.matchMedia('(min-width: 1024px)'); mq.addEventListener('change', ubahLebar) })
onBeforeUnmount(() => mq?.removeEventListener('change', ubahLebar))
function gulir() {
  const el = geser.value; if (!el) return
  aktif.value = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1))
}
function keHalaman(i) {
  const el = geser.value; if (!el) return
  el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' })
}
</script>
<template>
  <section v-if="menu.length" data-tur="menu-utama" class="kartu px-0 pb-3 pt-4 sm:pt-5" aria-labelledby="judul-menu-utama">
    <h2 id="judul-menu-utama" class="judul-bagian mb-1.5 px-4 sm:px-5">Menu Utama</h2>

    <ul v-if="lebar" class="grid gap-1 px-3 sm:px-4" style="grid-template-columns: repeat(auto-fill, minmax(108px, 1fr))">
      <li v-for="m in menu" :key="m.kode + m.ke" :class="'w-' + m.warna">
        <router-link :to="m.ke" class="tombol-menu">
          <span class="ikon-3d h-14 w-14 rounded-[18px]"><component :is="m.ikon" :size="28" weight="duotone" /></span>
          <span class="label">{{ m.label }}</span>
        </router-link>
      </li>
    </ul>

    <template v-else>
      <div ref="geser" class="geser flex snap-x snap-mandatory overflow-x-auto" @scroll.passive="gulir">
        <ul v-for="(h, i) in halaman" :key="i" class="grid w-full shrink-0 snap-start grid-cols-4 content-start gap-x-1 gap-y-1 px-3"
          :aria-label="`Menu halaman ${i + 1} dari ${halaman.length}`">
          <li v-for="m in h" :key="m.kode + m.ke" :class="'w-' + m.warna">
            <router-link :to="m.ke" class="tombol-menu">
              <span class="ikon-3d h-14 w-14 rounded-[18px]"><component :is="m.ikon" :size="28" weight="duotone" /></span>
              <span class="label">{{ m.label }}</span>
            </router-link>
          </li>
        </ul>
      </div>
      <div v-if="halaman.length > 1" class="mt-1 flex justify-center gap-1.5">
        <button v-for="(h, i) in halaman" :key="i" type="button" class="grid h-6 place-items-center px-0.5" :aria-label="`Ke halaman menu ${i + 1}`" :aria-current="aktif === i ? 'true' : undefined" @click="keHalaman(i)">
          <span :class="['block h-1.5 rounded-full transition-all', aktif === i ? 'w-5 bg-isi' : 'w-1.5 bg-teks3/35']" />
        </button>
      </div>
    </template>
  </section>
</template>
<style scoped>
.geser { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.geser::-webkit-scrollbar { display: none; }
.tombol-menu { display: flex; height: 100%; flex-direction: column; align-items: center; gap: .5rem; border-radius: 1rem; padding: .625rem .125rem; text-align: center; transition: background-color .15s, transform .1s; }
.tombol-menu:hover { background: rgb(var(--permukaan-2)); }
.tombol-menu:active { transform: scale(.95); }
.tombol-menu .label { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; font-size: 12px; font-weight: 700; line-height: 1.25; color: rgb(var(--teks)); }
</style>

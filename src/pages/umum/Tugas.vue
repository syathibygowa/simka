<!-- SIMKA PRO | src/pages/umum/Tugas.vue | v2.1 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// Semua menu yang terbuka bagi akun ini (Hak Akses), berkelompok, dengan pencarian dan saringan kelompok.
// "Sering Anda pakai" berisi tombol tupoksi teratas dari Menu Utama.
import { computed, ref } from 'vue'
import { PhMagnifyingGlass, PhX } from '@phosphor-icons/vue'
import { useSesi } from '@/stores/sesi'
import { menuUntuk, GRUP } from '@/lib/menu'
import { daftarMenuUtama } from '@/lib/menuUtama'
import { KATA_MENU } from '@/lib/kataMenu'

const sesi = useSesi()
const q = ref(''); const grup = ref('Semua')
const NAMA_GRUP = { 'Layanan Pegawai': 'Layanan pegawai', Layanan: 'Layanan santri', Fungsional: 'Tugas fungsional' }
const semua = computed(() => menuUntuk(sesi.peran, sesi.ciriMenu).filter((x) => !['beranda', 'profil'].includes(x.kode)))
const sering = computed(() => daftarMenuUtama(sesi).slice(0, 4).map((m) => ({ kode: m.kode, nama: m.label, ikon: m.ikon, warna: m.warna, ke: m.ke })))
const saringan = computed(() => ['Semua', ...GRUP.filter((g) => semua.value.some((m) => m.grup === g))])
const normal = (s) => String(s || '').toLowerCase()
const kelompok = computed(() => {
  const k = normal(q.value).trim()
  const cocok = (m) => !k || k.split(/\s+/).every((w) => `${normal(m.nama)} ${normal(m.grup)} ${normal(KATA_MENU[m.kode])}`.includes(w))
  const daftar = GRUP.filter((g) => grup.value === 'Semua' || grup.value === g)
    .map((g) => ({ g, n: NAMA_GRUP[g] || g, item: semua.value.filter((m) => m.grup === g && cocok(m)) }))
    .filter((x) => x.item.length)
  if (!k && grup.value === 'Semua' && sering.value.length) daftar.unshift({ g: 'sering', n: 'Sering Anda pakai', item: sering.value })
  return daftar
})
</script>
<template>
  <div class="space-y-4">
    <div class="space-y-3">
      <label class="flex h-[50px] items-center gap-2.5 rounded-2xl border border-garis bg-permukaan px-4 text-teks2 shadow-kartu">
        <PhMagnifyingGlass :size="20" weight="bold" class="shrink-0" />
        <input v-model="q" type="search" placeholder="Cari menu, misalnya &quot;izin&quot; atau &quot;rapor&quot;" aria-label="Cari menu"
          class="cari min-w-0 flex-1 border-0 bg-transparent text-[15px] text-teks outline-none placeholder:text-teks3" />
        <button v-if="q" type="button" class="grid h-8 w-8 place-items-center rounded-full hover:bg-permukaan2" aria-label="Hapus pencarian" @click="q = ''"><PhX :size="18" /></button>
      </label>
      <div class="geser -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" data-tur="saring-menu" role="radiogroup" aria-label="Saring kelompok menu">
        <button v-for="g in saringan" :key="g" type="button" role="radio" :aria-checked="grup === g"
          :class="['h-9 shrink-0 rounded-xl border px-3.5 text-[13px] font-bold transition', grup === g ? 'border-transparent bg-isi text-white' : 'border-garis bg-permukaan text-teks2 hover:text-teks']"
          @click="grup = g">{{ g === 'Semua' ? g : (NAMA_GRUP[g] || g) }}</button>
      </div>
    </div>

    <section v-for="k in kelompok" :key="k.g" class="kartu px-2.5 pb-2 pt-3.5" :aria-label="k.n">
      <div class="mb-1 flex items-baseline justify-between px-2">
        <h2 class="text-[15px] font-extrabold text-teks">{{ k.n }}</h2>
        <span class="text-xs font-semibold text-teks3">{{ k.g === 'sering' ? 'sesuai tugas Anda' : `${k.item.length} menu` }}</span>
      </div>
      <ul class="grid grid-cols-4 gap-x-1 gap-y-1 sm:grid-cols-6 lg:grid-cols-8">
        <li v-for="m in k.item" :key="m.kode + m.ke" :class="'w-' + m.warna">
          <router-link :to="m.ke" class="flex h-full flex-col items-center gap-2 rounded-2xl px-0.5 py-2.5 text-center transition hover:bg-permukaan2 active:scale-95">
            <span class="ikon-3d h-[52px] w-[52px] rounded-[17px]"><component :is="m.ikon" :size="26" weight="duotone" /></span>
            <span class="line-clamp-2 text-[12px] font-bold leading-tight text-teks">{{ m.nama }}</span>
          </router-link>
        </li>
      </ul>
    </section>
    <p v-if="!kelompok.length" class="kartu p-6 text-center text-sm text-teks3">Tidak ada menu yang cocok dengan "{{ q }}".</p>
  </div>
</template>
<style scoped>
.geser { scrollbar-width: none; } .geser::-webkit-scrollbar { display: none; }
.cari::-webkit-search-cancel-button { display: none; }
</style>

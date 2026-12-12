<!-- SIMKA PRO | src/components/TombolTur.vue | v1.1 | 14.38.9: keterangan tur otomatis pada sakelar Tur panduan aktif | 12/12/2026 -->
<script setup>
// Ikon kompas di bilah atas. Angka = tur yang belum diselesaikan (bila tur panduan aktif). Ketuk untuk membuka daftar tur:
// mulai tur, lihat yang sudah selesai, aktifkan/nonaktifkan tur panduan, atau ulangi semua.
import { ref, onMounted, watch } from 'vue'
import { PhCompass, PhCheckCircle, PhPlayCircle, PhArrowCounterClockwise } from '@phosphor-icons/vue'
import { useTur } from '@/stores/tur'
import { useSesi } from '@/stores/sesi'
import LembarBawah from './LembarBawah.vue'

const tur = useTur(); const sesi = useSesi()
const buka = ref(false)
onMounted(() => tur.muat())
watch(() => sesi.pengguna?.id, () => tur.muat())
function mulai(id) { buka.value = false; setTimeout(() => tur.mulai(id), 150) }
</script>
<template>
  <div class="w-agenda">
    <button type="button" class="tombol-ikon relative" :aria-label="tur.penanda ? `Tur panduan, ${tur.penanda} belum dicoba` : 'Tur panduan'" title="Tur panduan" data-tur="tur" @click="buka = true">
      <PhCompass :size="24" weight="duotone" :style="{ color: tur.penanda ? 'var(--c)' : undefined }" />
      <span v-if="tur.penanda" class="absolute right-1 top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#F2B705] px-1 text-[11px] font-bold leading-none text-[#1F1416] ring-2 ring-permukaan">{{ tur.penanda }}</span>
    </button>
    <LembarBawah v-model="buka" judul="Tur panduan">
      <div class="space-y-4">
        <label class="flex min-h-[52px] cursor-pointer items-center gap-3 rounded-2xl bg-permukaan2 px-4">
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-bold">Tur panduan aktif</span>
            <span class="block text-xs text-teks3">{{ tur.aktif ? 'Tur yang belum selesai tampil otomatis setiap aplikasi dibuka, dan angkanya tampil pada ikon kompas.' : 'Tur otomatis dan angka penanda dinonaktifkan. Tur tetap dapat dibuka dari daftar ini.' }}</span>
          </span>
          <input type="checkbox" class="peer sr-only" :checked="tur.aktif" @change="tur.aturAktif($event.target.checked)" />
          <span :class="['relative h-7 w-12 shrink-0 rounded-full transition', tur.aktif ? 'bg-isi' : 'bg-garis']" aria-hidden="true">
            <span :class="['absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all', tur.aktif ? 'left-6' : 'left-1']" />
          </span>
        </label>

        <ul class="space-y-2">
          <li v-for="x in tur.tersedia" :key="x.id" :class="'w-' + x.warna">
            <button type="button" class="flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-garis bg-permukaan px-3 py-2.5 text-left transition hover:bg-permukaan2" @click="mulai(x.id)">
              <span class="chip-ikon h-11 w-11 rounded-2xl"><component :is="x.ikon" :size="24" weight="duotone" /></span>
              <span class="min-w-0 flex-1">
                <span class="block text-sm font-bold">{{ x.judul }}</span>
                <span class="block text-xs text-teks3">{{ x.ket }} · {{ x.langkah.length }} langkah</span>
              </span>
              <PhCheckCircle v-if="tur.selesai.includes(x.id)" :size="24" weight="fill" class="shrink-0 text-[#1E7D4F] dark:text-[#5BD69A]" aria-label="Sudah selesai" />
              <PhPlayCircle v-else :size="26" weight="duotone" class="shrink-0 text-utama" aria-label="Belum dicoba" />
            </button>
          </li>
        </ul>
        <button type="button" class="tombol-teks w-full" :disabled="!tur.selesai.length" @click="tur.ulangSemua()"><PhArrowCounterClockwise :size="18" /> Tandai semua belum dicoba</button>
      </div>
    </LembarBawah>
  </div>
</template>

<!-- SIMKA PRO | src/components/PilihTema.vue | v1.3 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// Pilihan mode (Terang, Gelap, Ikuti sistem) dan warna tema. Warna yang belum dipilih mengikuti tema bawaan lembaga.
import { PhSun, PhMoon, PhDesktop, PhCheck } from '@phosphor-icons/vue'
import { useTema, WARNA_TEMA } from '@/stores/tema'
import { useSesi } from '@/stores/sesi'
defineProps({ tanpaWarna: { type: Boolean, default: false } })
const tema = useTema()
const sesi = useSesi()
const PILIHAN = [
  { k: 'terang', label: 'Terang', ikon: PhSun },
  { k: 'gelap', label: 'Gelap', ikon: PhMoon },
  { k: 'sistem', label: 'Sistem', ikon: PhDesktop },
]
</script>
<template>
  <div class="space-y-2" data-tur="tema">
    <div class="grid grid-cols-3 gap-1 rounded-2xl bg-permukaan2 p-1" role="radiogroup" aria-label="Mode tampilan">
      <button v-for="p in PILIHAN" :key="p.k" type="button" role="radio" :aria-checked="tema.pilihan === p.k"
        :class="['flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-2 text-sm font-semibold transition',
                 tema.pilihan === p.k ? 'bg-permukaan text-teks shadow-kartu' : 'text-teks2 hover:text-teks']"
        @click="tema.atur(p.k, sesi.pengguna?.id)">
        <component :is="p.ikon" :size="18" weight="duotone" /> {{ p.label }}
      </button>
    </div>
    <div v-if="!tanpaWarna" class="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Warna tema">
      <button v-for="w in WARNA_TEMA" :key="w.k" type="button" role="radio" :aria-checked="tema.warna === w.k"
        :class="['flex min-h-[48px] items-center gap-2 rounded-xl border px-2.5 text-left text-xs font-semibold leading-tight transition',
                 tema.warna === w.k ? 'border-utama bg-permukaan text-teks shadow-kartu' : 'border-garis text-teks2 hover:text-teks']"
        @click="tema.aturWarna(w.k, sesi.pengguna?.id)">
        <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-white" :style="{ background: w.isi }">
          <PhCheck v-if="tema.warna === w.k" :size="14" weight="bold" />
        </span>
        <span>{{ w.n }}<span v-if="!tema.warnaPilihan && tema.bawaan === w.k" class="block font-medium text-teks3">bawaan</span></span>
      </button>
    </div>
  </div>
</template>

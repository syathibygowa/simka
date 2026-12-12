<!-- SIMKA PRO | src/pages/beranda/Sapaan.vue | v2.0 | 14.38.4: kepala Beranda baru — salam, jam, pencarian menu; kartu presensi menumpang di bawahnya | 12/12/2026 -->
<script setup>
// Kepala Beranda: gradasi warna tema dengan pola khatam, salam, nama, jabatan, jam dan tanggal Masehi/Hijriah,
// kotak "Cari menu atau keperluan…". Isi slot (kartu presensi) tampil menumpang di tepi bawah kepala.
import { ref, onMounted, onBeforeUnmount, useSlots } from 'vue'
import { useSesi } from '@/stores/sesi'
import { formatHari, formatHijriah, formatJam, salamWaktu, sekarang } from '@/lib/tanggal'
import PolaKhatam from '@/components/PolaKhatam.vue'
import CariMenu from '@/components/CariMenu.vue'
defineProps({ keterangan: String })
const sesi = useSesi(); const slots = useSlots()
const kini = ref(sekarang()); let t
onMounted(() => (t = setInterval(() => (kini.value = sekarang()), 1000)))
onBeforeUnmount(() => clearInterval(t))
const PERAN = { superadmin: 'Superadmin', admin: 'Admin', pegawai: 'Pegawai' }
</script>
<template>
  <section>
    <div :class="['sapaan relative rounded-[1.75rem] px-4 pt-4 text-white sm:px-6 sm:pt-6', slots.default ? 'pb-16 sm:pb-[4.5rem]' : 'pb-5 sm:pb-6']">
      <div class="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.75rem]"><PolaKhatam :opasitas="0.12" :ukuran="58" /></div>
      <div class="relative flex items-start justify-between gap-4">
        <div class="min-w-0">
          <p class="text-sm font-semibold text-white/90">{{ salamWaktu() }},</p>
          <h2 class="mt-0.5 truncate text-[1.35rem] font-extrabold leading-tight text-white sm:text-[1.75rem]">{{ sesi.pengguna?.nama_lengkap }}</h2>
          <p class="mt-1 truncate text-sm text-white/90">{{ PERAN[sesi.peran] }} – {{ sesi.pengguna?.jabatan }}</p>
        </div>
        <div class="shrink-0 text-right">
          <p class="text-[1.65rem] font-extrabold leading-none tabular-nums tracking-tight sm:text-[2.1rem]">{{ formatJam(kini) }}<span class="ml-1 text-xs font-bold">WITA</span></p>
          <p class="mt-1 hidden text-sm font-semibold sm:block">{{ formatHari(kini) }}</p>
          <p class="mt-1 text-xs text-white/90 sm:text-sm">{{ formatHijriah(kini) }}</p>
        </div>
      </div>
      <p class="relative mt-1 text-xs font-semibold text-white/90 sm:hidden">{{ formatHari(kini) }}</p>
      <p v-if="keterangan" class="relative mt-2 max-w-xl text-sm text-white">{{ keterangan }}</p>
      <div class="relative mt-4 max-w-2xl"><CariMenu /></div>
    </div>
    <div v-if="slots.default" class="relative -mt-12 px-3 sm:-mt-14 sm:px-5"><slot /></div>
  </section>
</template>
<style scoped>.sapaan { background: var(--gradasi-utama); }</style>

<!-- SIMKA PRO | src/components/TombolWA.vue | v1.2 | 14.38.18: perapian: kode tak terpakai dihapus | 17/12/2026 -->
<script setup>
// Tombol WA untuk satu penerima (membuka wa.me dengan pesan terisi). Nonaktif bila nomor HP kosong.
import { PhWhatsappLogo } from '@phosphor-icons/vue'
import { tautanWA } from '@/lib/wa'
defineProps({ hp: String, pesan: String, label: { type: String, default: 'WA' }, kecil: Boolean })
</script>
<template>
  <a v-if="hp" :href="tautanWA(hp, pesan)" target="_blank" rel="noopener" :class="['tombol-wa-garis w-presensi', kecil && 'min-h-[40px] px-3 text-sm']">
    <PhWhatsappLogo :size="kecil ? 18 : 20" weight="duotone" />{{ label }}</a>
  <span v-else :class="['tombol-garis cursor-not-allowed opacity-60', kecil && 'min-h-[40px] px-3 text-sm']" title="Nomor HP belum diisi di Data Pegawai"><PhWhatsappLogo :size="kecil ? 18 : 20" />{{ label }} (HP kosong)</span>
</template>

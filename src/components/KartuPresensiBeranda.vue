<!-- SIMKA PRO | src/components/KartuPresensiBeranda.vue | v1.1 | 14.38.8: tur panduan: ikon kompas berpenanda, sorotan langkah demi langkah | 12/12/2026 -->
<script setup>
// Kartu Presensi hari ini: ringkasan sesi pegawai, tombol Presensi, dan penanda setiap sesi wajib hari ini.
import { computed, onMounted } from 'vue'
import { PhFingerprint } from '@phosphor-icons/vue'
import { useSesi } from '@/stores/sesi'
import { useDataPresensi } from '@/stores/presensi'
import { formatJam } from '@/lib/tanggal'

const sesi = useSesi(); const dp = useDataPresensi()
onMounted(() => dp.muatHarian())
const ringkas = computed(() => {
  if (!dp.harian) return 'Memuat sesi hari ini…'
  if (!dp.sesiHariIni.length) return 'Tidak ada sesi presensi hari ini'
  if (dp.terbuka.length) return `Sesi terbuka: ${dp.terbuka.map((s) => s.nama_sesi).join(', ')}`
  const b = dp.berikut
  return `${dp.selesaiWajib} dari ${dp.jumlahWajib} sesi tercatat${b ? ` · berikutnya ${b.nama_sesi} ${formatJam(b.mulai)}` : ''}`
})
const STATUS = { hadir: 'Hadir', terlambat: 'Terlambat', izin: 'Izin', sakit: 'Sakit', alpa: 'Tidak hadir', dinas: 'Dinas luar', cuti: 'Cuti' }
const chip = computed(() => (dp.sesiHariIni || []).filter((s) => !s.opsional).slice(0, 4).map((s) => ({
  id: s.session_id || s.nama_sesi, nama: s.nama_sesi, sudah: !!s.status,
  ket: s.status ? (STATUS[s.status] || 'Tercatat') : formatJam(s.mulai),
})))
</script>
<template>
  <router-link v-if="sesi.tingkat('presensi') >= 1" to="/presensi" data-tur="kartu-presensi" class="w-presensi block rounded-[1.375rem] bg-permukaan p-4 shadow-apung ring-1 ring-garis/60">
    <span class="flex items-center gap-3">
      <span class="ikon-3d h-[52px] w-[52px] rounded-2xl"><PhFingerprint :size="30" weight="duotone" /></span>
      <span class="min-w-0 flex-1">
        <span class="block text-base font-extrabold leading-tight text-teks">Presensi hari ini</span>
        <span class="mt-0.5 line-clamp-2 block text-[13px] text-teks2">{{ ringkas }}</span>
      </span>
      <span class="grid h-11 shrink-0 place-items-center rounded-2xl bg-isi px-4 text-sm font-extrabold text-white">Presensi</span>
    </span>
    <span v-if="chip.length" class="mt-3 grid gap-1.5" :style="{ gridTemplateColumns: `repeat(${chip.length}, minmax(0, 1fr))` }">
      <span v-for="c in chip" :key="c.id" :class="['min-w-0 rounded-xl px-2 py-1.5', c.sudah ? 'bg-[color-mix(in_srgb,var(--c)_14%,transparent)]' : 'bg-permukaan2']">
        <span class="block truncate text-[11px] font-bold" :style="c.sudah ? { color: 'var(--c)' } : null">{{ c.nama }}</span>
        <span class="block truncate text-[11px] text-teks3">{{ c.ket }}</span>
      </span>
    </span>
  </router-link>
</template>

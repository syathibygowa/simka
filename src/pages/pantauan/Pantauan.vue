<!-- SIMKA PRO | src/pages/pantauan/Pantauan.vue | v2.9 | 14.38.6: ikon menu datar kembali, bilah aplikasi HP dan elemen pilihan mengikuti warna tema di semua halaman | 12/12/2026 -->
<script setup>
// Layar Pantauan (Blueprint Bagian 28) berbentuk SLIDE layar penuh untuk presentasi dan SmartTV.
//   Dibuka dari tombol "Layar Pantauan" di Beranda (bukan menu). Slide: Santri, Pegawai, SMP, SMA, Tahfizh, Hafalan, Asrama,
//   Kegiatan Santri, Medis, Security, Ekskul, Perizinan, Laporan dan Agenda.
//   v2.1: pindah hari (‹ tanggal ›): hari sebelumnya menampilkan keadaan akhir hari itu (23.59 WITA), tanpa pembaruan langsung.
//   Isi: kartu statistik berwarna + grafik. Diperbarui langsung (Realtime + tiap 60 detik); jam berjalan dan jam pembaruan.
//   Pindah slide: geser samping atau atas-bawah, roda tetikus, tombol panah/penunjuk, papan ketik (← → ↑ ↓ Spasi), putar otomatis.
//   Saringan: putra/putri, SMP/SMA, bidang (pegawai). Admin/superadmin: ketuk kartu → daftar nama → cetak F4/Excel.
//   v2.6: rincian kartu (daftar, cetak, Excel) juga untuk pimpinan — Direktur, Wakil Direktur, Yayasan, Kepala Bidang — dan pemegang
//   hak Layar Pantauan tingkat Input/ubah. Slide Kinerja Bidang (bulan berjalan s.d. kemarin) dengan grafik skor dan peta indikator.
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import * as XLSX from 'xlsx'
import { PhFunnel, PhArrowLeft, PhCaretLeft, PhCaretRight, PhPlay, PhPause, PhArrowsOut, PhArrowsIn, PhArrowClockwise, PhEye, PhDownloadSimple, PhLock, PhCalendarBlank, PhClockCounterClockwise } from '@phosphor-icons/vue'
import { usePantauan } from '@/stores/pantauan'
import { useSesi } from '@/stores/sesi'
import { susunSlide } from '@/lib/slidePantauan'
import { useRekapPresensi } from '@/stores/rekapPresensi'
import { useTahunAjaran } from '@/stores/tahunAjaran'
import { useTahfizh } from '@/stores/tahfizh'
import { useBeranda } from '@/stores/beranda'
import { useKinerja } from '@/stores/kinerja'
import { periodeBerjalan } from '@/lib/kinerja'
import { JENJANG_PENDEK, penandaKelompok } from '@/lib/santri'
import { formatJam, formatPanjang, formatPendek, hariIniISO, HARI } from '@/lib/tanggal'
import LogoSimka from '@/components/LogoSimka.vue'
import LembarBawah from '@/components/LembarBawah.vue'
import GrafikBatang from '@/components/grafik/GrafikBatang.vue'
import GrafikLingkaran from '@/components/grafik/GrafikLingkaran.vue'
import GrafikSkor from '@/components/grafik/GrafikSkor.vue'
import PetaKinerja from '@/components/kinerja/PetaKinerja.vue'
import DokumenCetak from '@/components/cetak/DokumenCetak.vue'
import TandaTangan from '@/components/cetak/TandaTangan.vue'

const pt = usePantauan(); const sesi = useSesi(); const router = useRouter(); const route = useRoute()
const admin = computed(() => ['admin', 'superadmin'].includes(sesi.peran))
// Rincian kartu: admin/superadmin, pimpinan tinggi (Direktur, Wakil Direktur, Yayasan, Kepala Bidang), hak Layar Pantauan ≥ Input/ubah
const bolehRinci = computed(() => admin.value || !!sesi.tugas?.pimpinan || sesi.tingkat('pantauan') >= 2)

// ---------- Saringan (tersimpan di perangkat) ----------
const simpanan = (() => { try { return JSON.parse(localStorage.getItem('simka.layar.saring') || '{}') } catch { return {} } })()
const f = ref({ jk: simpanan.jk || '', jenjang: simpanan.jenjang || '', bidang: simpanan.bidang || '' })
watch(f, (v) => { try { localStorage.setItem('simka.layar.saring', JSON.stringify(v)) } catch { /* abaikan */ } }, { deep: true })
// Data slide pindahan dari beranda (Presensi Sesi, Santri Sesi, Ringkasan Tahfizh, Administrasi): langsung (Realtime), hari berjalan
const rp = useRekapPresensi(); const ta = useTahunAjaran(); const tz = useTahfizh(); const br = useBeranda(); const kn = useKinerja()
// Kinerja bidang: bulan berjalan s.d. kemarin (data hari lampau), dimuat saat dibuka lalu tiap jam
const kinerja = ref(null); let pewaktuKinerja = null
function muatKinerja(segar = false) { const p = periodeBerjalan(); kn.muat(p.mulai, p.selesai, segar).then((v) => { kinerja.value = v }).catch(() => {}) }
const tambahan = computed(() => ({ presensi: rp.stat, santri: ta.statistik, tahfizh: tz.beranda, kelola: br.data?.kelola, kinerja: kinerja.value }))
const slide = computed(() => (pt.data ? susunSlide(pt.data, f.value, tambahan.value) : []))
const saringanTeks = computed(() => [f.value.jk === 'L' ? 'putra' : f.value.jk === 'P' ? 'putri' : '', f.value.jenjang ? JENJANG_PENDEK[f.value.jenjang] : '',
  f.value.bidang ? pt.data?.bidang.find((b) => b.id === f.value.bidang)?.nama : ''].filter(Boolean).join(', '))

// ---------- Slide aktif ----------
const idx = ref(0); let sudahAwal = false
const aktif = computed(() => slide.value[idx.value])
watch(slide, (s) => { if (!sudahAwal && s.length) { sudahAwal = true; const i = s.findIndex((x) => x.k === route.query.slide); if (i >= 0) idx.value = i } }, { immediate: true })
function ke(i, manual = true) {
  const n = slide.value.length; if (!n) return
  idx.value = (i + n) % n
  router.replace({ query: { ...route.query, slide: slide.value[idx.value].k } })
  if (manual) jedaOtomatis()
}
const lanjut = (m = true) => ke(idx.value + 1, m)
const mundur = () => ke(idx.value - 1)

// ---------- Putar otomatis ----------
const putar = ref(false); const detik = ref(20); let pewaktu = null; let jeda = null
function aturPutar() { clearInterval(pewaktu); if (putar.value) pewaktu = setInterval(() => lanjut(false), detik.value * 1000) }
function jedaOtomatis() { if (!putar.value) return; clearInterval(pewaktu); clearTimeout(jeda); jeda = setTimeout(aturPutar, 30000) }
watch([putar, detik], aturPutar)

// ---------- Jam berjalan ----------
const kini = ref(new Date()); let detak = null
const jam = computed(() => kini.value.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Makassar' }).replace(/:/g, '.'))

// ---------- Layar penuh ----------
const penuh = ref(false)
async function alihPenuh() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen() } catch { /* tidak didukung */ }
}
const cekPenuh = () => { penuh.value = !!document.fullscreenElement }

// ---------- Geser, roda, papan ketik ----------
const isi = ref([]); let awal = null; let kunciRoda = false
const tepi = (arah) => { const el = isi.value[idx.value]; if (!el) return true; return arah > 0 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 4 : el.scrollTop <= 4 }
function sentuhMulai(e) { if (lembar.value || pratinjau.value) return; const t = e.touches?.[0]; if (t) awal = { x: t.clientX, y: t.clientY } }
function sentuhAkhir(e) {
  if (!awal) return; const t = e.changedTouches?.[0]; const dx = t.clientX - awal.x; const dy = t.clientY - awal.y; awal = null
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.2) return dx < 0 ? lanjut() : mundur()
  if (Math.abs(dy) > 80 && Math.abs(dy) > Math.abs(dx) * 1.2) { if (dy < 0 && tepi(1)) lanjut(); else if (dy > 0 && tepi(-1)) mundur() }
}
function roda(e) {
  if (lembar.value || pratinjau.value || kunciRoda || Math.abs(e.deltaY) < 30) return
  const arah = e.deltaY > 0 ? 1 : -1; if (!tepi(arah)) return
  kunciRoda = true; setTimeout(() => (kunciRoda = false), 800); arah > 0 ? lanjut() : mundur()
}
function tombol(e) {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || lembar.value || pratinjau.value) return
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); lanjut() }
  else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); mundur() }
  else if (e.key === 'f' || e.key === 'F') alihPenuh()
  else if (e.key === 'p' || e.key === 'P') putar.value = !putar.value
}

// ---------- Pindah hari ----------
const tglPilih = computed(() => pt.tanggal || hariIniISO())
const geserTgl = (iso, n) => { const d = new Date(`${iso}T12:00:00+08:00`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
function keTanggal(t) {
  if (!t || t > hariIniISO()) return
  const v = t === hariIniISO() ? null : t
  pt.muat(v); router.replace({ query: { ...route.query, tgl: v || undefined } })
}
// Tautan/riwayat peramban yang mengubah ?tgl= pada halaman yang sama
watch(() => route.query.tgl, (t) => { const v = t && t < hariIniISO() ? t : null; if (v !== (pt.tanggal || null)) pt.muat(v) })
const pemilih = ref(null)
function bukaPemilih() { try { pemilih.value?.showPicker() } catch { pemilih.value?.click() } }
const labelTgl = computed(() => { const d = new Date(`${tglPilih.value}T12:00:00+08:00`); return `${HARI[d.getUTCDay()]}, ${formatPendek(tglPilih.value)}` })

onMounted(() => {
  pt.mulai(route.query.tgl && route.query.tgl < hariIniISO() ? route.query.tgl : null); detak = setInterval(() => (kini.value = new Date()), 1000)
  if (bolehRinci.value) rp.mulai()
  muatKinerja(); pewaktuKinerja = setInterval(() => muatKinerja(true), 3600000)
  ta.muatStatistik().catch(() => {}); ta.dengarkan?.(); tz.muatBeranda().catch(() => {}); tz.dengarkanBeranda?.(); if (!br.data) br.muat()
  window.addEventListener('keydown', tombol); document.addEventListener('fullscreenchange', cekPenuh)
})
onBeforeUnmount(() => {
  pt.berhenti(); ta.berhenti?.(); tz.berhentiBeranda?.(); clearInterval(detak); clearInterval(pewaktu); clearTimeout(jeda); clearInterval(pewaktuKinerja); if (bolehRinci.value) rp.berhenti()
  window.removeEventListener('keydown', tombol); document.removeEventListener('fullscreenchange', cekPenuh)
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
})

// ---------- Detail (admin, superadmin, pimpinan): daftar, cetak, Excel ----------
const lembar = ref(false); const daftar = ref(null); const pratinjau = ref(false); const penanda = ref({ jabatan: 'Direktur', nama: '', niy: '' })
function buka(k) { if (!bolehRinci.value || !k?.daftar) return; daftar.value = k.daftar; lembar.value = true; jedaOtomatis() }
// Mengetahui: kepala bidang sesuai isi daftar (rekap kelas/kamar/halaqah/ekskul), selain itu Direktur
async function cetak() { penanda.value = await penandaKelompok(daftar.value?.ttd || { jenis: 'umum' }).catch(() => penanda.value); pratinjau.value = true }
function ekspor() {
  const x = daftar.value
  const ws = XLSX.utils.aoa_to_sheet([[x.judul], [`${formatPanjang(pt.data.tanggal)}, pukul ${formatJam(pt.data.waktu)} WITA${saringanTeks.value ? ' · ' + saringanTeks.value : ''}`], [],
    ['No.', ...x.kolom.map((c) => c[1])], ...x.baris.map((b, i) => [i + 1, ...x.kolom.map((c) => b[c[0]] ?? '')]), ...(x.total ? [['', ...x.kolom.map((c) => x.total[c[0]] ?? '')]] : []), ...(x.catatan?.length ? [[], ['Catatan:'], ...x.catatan.map((c, i) => [`${i + 1}. ${c}`])] : [])])
  ws['!cols'] = [{ wch: 5 }, ...x.kolom.map((c) => ({ wch: c[2] + 6 }))]
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Pantauan'); XLSX.writeFile(wb, `Pantauan-${x.judul.replace(/[^\w]+/g, '-')}-${pt.data.tanggal}.xlsx`)
}
const keluar = () => router.push('/')
const kendali = ref(false) // HP: saringan dan tombol disembunyikan agar slide lapang
</script>
<template>
  <div class="flex h-[100dvh] flex-col overflow-hidden bg-latar text-teks" @touchstart.passive="sentuhMulai" @touchend.passive="sentuhAkhir" @wheel.passive="roda">
    <!-- Bilah atas -->
    <header class="flex flex-wrap items-center gap-2 border-b border-garis bg-permukaan px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] lg:px-5">
      <button class="tombol-ikon" aria-label="Kembali ke Beranda" @click="keluar"><PhArrowLeft :size="22" /></button>
      <LogoSimka :size="34" class="hidden text-utama sm:block" />
      <div class="min-w-0 flex-1">
        <p class="truncate text-base font-extrabold leading-tight lg:text-xl">Layar Pantauan<span v-if="aktif" class="font-semibold text-teks2"> · {{ aktif.judul }}</span></p>
        <p class="flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-xs text-teks2 lg:text-sm">
          <template v-if="pt.data?.lalu"><PhClockCounterClockwise :size="14" weight="bold" class="text-[#B7791F]" /><b>Riwayat</b><span class="truncate">· keadaan akhir hari, 23.59 WITA</span></template>
          <template v-else>
          <span class="relative flex h-2.5 w-2.5"><span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1E7D4F] opacity-60" /><span class="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#1E7D4F]" /></span>
          <b>Langsung</b><b class="tabular-nums"> {{ jam }} WITA</b><span class="truncate">· diperbarui {{ pt.data ? formatJam(pt.data.waktu) : '…' }} WITA</span></template></p>
      </div>
      <div class="flex items-center justify-between gap-1 rounded-2xl border border-garis bg-permukaan2 p-0.5 order-2 w-full sm:order-none sm:w-auto" role="group" aria-label="Pilih hari pantauan">
        <button class="tombol-ikon h-9 w-9" aria-label="Hari sebelumnya" @click="keTanggal(geserTgl(tglPilih, -1))"><PhCaretLeft :size="18" weight="bold" /></button>
        <button type="button" class="relative flex min-h-[36px] items-center gap-1.5 rounded-xl px-2 text-sm font-semibold tabular-nums" aria-label="Pilih tanggal" @click="bukaPemilih">
          <PhCalendarBlank :size="16" /> {{ labelTgl }}
          <input ref="pemilih" type="date" class="pointer-events-none absolute inset-0 opacity-0" :value="tglPilih" :max="hariIniISO()" tabindex="-1" aria-hidden="true" @change="keTanggal($event.target.value)" /></button>
        <button class="tombol-ikon h-9 w-9" aria-label="Hari berikutnya" :disabled="!pt.tanggal" @click="keTanggal(geserTgl(tglPilih, 1))"><PhCaretRight :size="18" weight="bold" /></button>
        <button v-if="pt.tanggal" class="min-h-[36px] rounded-xl px-2 text-xs font-bold text-[#1E7D4F] dark:text-[#6EE7B7]" @click="keTanggal(hariIniISO())">Hari ini</button>
      </div>
      <button class="tombol-ikon lg:hidden" :aria-expanded="kendali" aria-label="Saringan dan kendali" @click="kendali = !kendali"><PhFunnel :size="22" :weight="kendali ? 'fill' : 'regular'" /></button>
      <div :class="['w-full flex-wrap items-center gap-1.5 order-3 sm:order-none lg:flex lg:w-auto', kendali ? 'flex' : 'hidden']">
        <select v-model="f.jk" class="isian min-h-[38px] w-auto py-1 text-sm" aria-label="Saring putra/putri"><option value="">Putra dan putri</option><option value="L">Putra</option><option value="P">Putri</option></select>
        <select v-model="f.jenjang" class="isian min-h-[38px] w-auto py-1 text-sm" aria-label="Saring jenjang"><option value="">SMP dan SMA</option><option value="wustha">SMP (Wustha)</option><option value="sma">SMA</option></select>
        <select v-model="f.bidang" class="isian min-h-[38px] w-auto py-1 text-sm" aria-label="Saring bidang pegawai"><option value="">Semua bidang</option><option v-for="b in pt.data?.bidang || []" :key="b.id" :value="b.id">{{ b.nama }}</option></select>
        <button class="tombol-ikon" :aria-label="putar ? 'Hentikan putar otomatis' : 'Putar otomatis'" :title="putar ? 'Hentikan putar otomatis (P)' : 'Putar otomatis (P)'" @click="putar = !putar">
          <component :is="putar ? PhPause : PhPlay" :size="22" weight="fill" :class="putar && 'text-[#1E7D4F]'" /></button>
        <select v-if="putar" v-model.number="detik" class="isian min-h-[38px] w-auto py-1 text-sm" aria-label="Lama tiap slide"><option :value="10">10 dtk</option><option :value="20">20 dtk</option><option :value="30">30 dtk</option><option :value="60">60 dtk</option></select>
        <button class="tombol-ikon" aria-label="Muat ulang" :disabled="pt.memuat" @click="pt.muat()"><PhArrowClockwise :size="22" :class="pt.memuat && 'animate-spin'" /></button>
        <button class="tombol-ikon" :aria-label="penuh ? 'Keluar layar penuh' : 'Layar penuh'" title="Layar penuh (F)" @click="alihPenuh"><component :is="penuh ? PhArrowsIn : PhArrowsOut" :size="22" /></button>
      </div>
    </header>

    <div v-if="pt.galat && !pt.data" class="grid flex-1 place-items-center p-6 text-center text-teks2"><div><PhLock :size="44" weight="duotone" class="mx-auto text-teks3" /><p class="mt-2">{{ pt.galat }}</p></div></div>
    <p v-else-if="!pt.data" class="grid flex-1 place-items-center text-teks3">Memuat Layar Pantauan…</p>

    <!-- Slide -->
    <main v-else class="relative flex-1 overflow-hidden">
      <div class="flex h-full transition-transform duration-500 ease-out" :style="{ transform: `translateX(-${idx * 100}%)` }">
        <section v-for="(s, i) in slide" :key="s.k" :ref="(el) => (isi[i] = el)" class="h-full w-full shrink-0 overflow-y-auto px-4 pb-6 pt-4 lg:px-12 lg:pt-6" :class="'w-' + s.w" :aria-hidden="i !== idx" :inert="i !== idx || undefined">
          <div class="mb-4 flex items-center gap-3 lg:mb-6">
            <span class="ikon-judul"><component :is="s.ikon" :size="34" weight="duotone" /></span>
            <div class="min-w-0"><h1 class="text-2xl font-extrabold leading-tight lg:text-4xl">{{ s.judul }}</h1><p class="text-sm text-teks2 lg:text-lg">{{ s.sub }}<template v-if="saringanTeks"> · {{ saringanTeks }}</template></p></div>
            <span class="ml-auto hidden text-sm font-bold text-teks3 sm:block lg:text-lg">{{ i + 1 }}/{{ slide.length }}</span>
          </div>
          <div class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:gap-4 xl:grid-cols-5">
            <component :is="bolehRinci && k.daftar ? 'button' : 'div'" v-for="k in s.kartu" :key="k.j" :type="bolehRinci && k.daftar ? 'button' : undefined" :class="['kartu-slide', 'w-' + k.w, bolehRinci && k.daftar && 'bisa']" :aria-label="bolehRinci && k.daftar ? `${k.j}: ${k.v}. Lihat daftar` : undefined" @click="buka(k)">
              <span class="ikon-slide"><component :is="k.i" :size="26" weight="duotone" /></span>
              <span :class="['angka', String(k.v).length > 7 && 'panjang']">{{ k.v }}</span>
              <span class="judul">{{ k.j }}</span>
              <span class="ket">{{ k.ket }}</span>
            </component>
          </div>
          <div v-if="s.grafik?.length" class="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-2 lg:gap-5">
            <div v-for="g in s.grafik" :key="g.judul" :class="['kartu grafik-slide flex items-center justify-center p-4 lg:p-5', g.lebar && 'lg:col-span-2']">
              <GrafikSkor v-if="g.tipe === 'skor' && g.data.length" class="w-full" :judul="g.judul" :data="g.data" :bisa="bolehRinci" @pilih="buka" />
              <PetaKinerja v-else-if="g.tipe === 'peta' && g.baris.length" :judul="g.judul" :baris="g.baris" :total="g.total" :bisa="bolehRinci" @pilih="buka" />
              <GrafikBatang v-else-if="g.tipe === 'batang' && g.label.length" class="w-full" :judul="g.judul" :label="g.label" :seri="g.seri" :sumbu-y="g.sumbuY" />
              <GrafikLingkaran v-else-if="g.tipe === 'lingkaran' && g.data.some((x) => x.nilai)" :judul="g.judul" :data="g.data" :satuan="g.satuan || 'santri'" />
              <p v-else class="py-10 text-center text-sm text-teks3">{{ g.judul }}: belum ada data {{ pt.data.lalu ? 'pada hari itu' : 'hari ini' }}.</p>
            </div>
          </div>
        </section>
      </div>
      <button class="panah left-2" aria-label="Slide sebelumnya" @click="mundur"><PhCaretLeft :size="28" weight="bold" /></button>
      <button class="panah right-2" aria-label="Slide berikutnya" @click="lanjut()"><PhCaretRight :size="28" weight="bold" /></button>
    </main>

    <!-- Penunjuk slide -->
    <nav v-if="slide.length" class="flex gap-1.5 overflow-x-auto border-t border-garis bg-permukaan px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2" aria-label="Daftar slide">
      <button v-for="(s, i) in slide" :key="s.k" type="button" :aria-current="i === idx ? 'true' : undefined" @click="ke(i)"
        :class="['flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold lg:text-sm', 'w-' + s.w, i === idx ? 'titik-aktif text-teks' : 'border-garis text-teks2']">
        <component :is="s.ikon" :size="16" weight="duotone" style="color: var(--c)" /> {{ s.judul }}</button>
    </nav>

    <LembarBawah v-model="lembar" lebar :judul="daftar?.judul || 'Daftar'">
      <div v-if="daftar" class="pb-2">
        <div class="mb-3 flex flex-wrap items-center gap-2">
          <p class="flex-1 text-sm text-teks2">{{ daftar.baris.length }} data · {{ formatPanjang(pt.data.tanggal) }}{{ saringanTeks ? ' · ' + saringanTeks : '' }}</p>
          <button class="tombol-garis w-pengajuan min-h-[40px] px-3 text-sm" @click="cetak"><PhEye :size="18" style="color: var(--c)" /> Cetak</button>
          <button class="tombol-garis w-santri min-h-[40px] px-3 text-sm" @click="ekspor"><PhDownloadSimple :size="18" style="color: var(--c)" /> Ekspor</button>
        </div>
        <ul v-if="daftar.catatan?.length" class="mb-3 space-y-1 rounded-xl bg-permukaan2 p-3 text-sm text-teks2">
          <li v-for="(c, i) in daftar.catatan" :key="i" class="flex gap-1.5"><span class="text-teks3">•</span><span>{{ c }}</span></li></ul>
        <div class="max-h-[60vh] overflow-auto rounded-xl border border-garis">
          <table class="w-full min-w-[560px] text-left text-sm">
            <thead class="sticky top-0 bg-permukaan2 text-teks2"><tr><th class="px-3 py-2 font-bold">No.</th><th v-for="c in daftar.kolom" :key="c[0]" class="px-3 py-2 font-bold">{{ c[1] }}</th></tr></thead>
            <tbody class="divide-y divide-garis">
              <tr v-for="(r, i) in daftar.baris" :key="i" :class="r._tidak && 'baris-tidak'"><td class="px-3 py-2 tabular-nums text-teks3">{{ i + 1 }}</td><td v-for="c in daftar.kolom" :key="c[0]" class="px-3 py-2">{{ r[c[0]] ?? '–' }}</td></tr>
              <tr v-if="daftar.total && daftar.baris.length" class="bg-permukaan2 font-bold"><td /><td v-for="c in daftar.kolom" :key="c[0]" class="px-3 py-2">{{ daftar.total[c[0]] }}</td></tr>
            </tbody>
          </table>
          <p v-if="!daftar.baris.length" class="py-6 text-center text-sm text-teks3">Tidak ada data.</p>
        </div>
      </div>
    </LembarBawah>

    <DokumenCetak jenis="pantauan" :konteks="{ kelompok: daftar?.ttd || null }" v-if="daftar" kop="pondok" :judul="daftar.judul" :subjudul="`${formatPanjang(pt.data.tanggal)}, pukul ${formatJam(pt.data.waktu)} WITA${saringanTeks ? ' · ' + saringanTeks : ''}`"
      v-model:pratinjau="pratinjau" :pencetak="sesi.pengguna?.nama_lengkap" :mendatar="daftar.kolom.length > 5 && !daftar.tegak">
      <p style="margin: 0 0 6pt">Jumlah: {{ daftar.baris.length }}</p>
      <table class="tabel kecil">
        <thead><tr><th style="width:5%">No.</th><th v-for="c in daftar.kolom" :key="c[0]" :style="{ width: c[2] + '%' }">{{ c[1] }}</th></tr></thead>
        <tbody>
          <tr v-for="(r, i) in daftar.baris" :key="i" :class="r._tidak && 'baris-tidak-cetak'"><td class="tengah">{{ i + 1 }}</td><td v-for="c in daftar.kolom" :key="c[0]" :class="typeof r[c[0]] === 'number' && 'tengah'">{{ r[c[0]] ?? '–' }}</td></tr>
          <tr v-if="daftar.total && daftar.baris.length"><td /><td v-for="c in daftar.kolom" :key="c[0]" :class="typeof daftar.total[c[0]] === 'number' && 'tengah'">{{ daftar.total[c[0]] }}</td></tr>
          <tr v-if="!daftar.baris.length"><td :colspan="daftar.kolom.length + 1" class="tengah">Tidak ada data.</td></tr>
        </tbody>
      </table>
      <div v-if="daftar.catatan?.length" style="margin-top: 6pt"><p style="margin: 0 0 2pt; font-weight: bold">Catatan:</p>
        <ol style="margin: 0; padding-left: 14pt"><li v-for="(c, i) in daftar.catatan" :key="i">{{ c }}</li></ol></div>
      <template #ttd>
        <TandaTangan :kiri="{ pengantar: 'Mengetahui,', jabatan: penanda.jabatan || 'Direktur', nama: penanda.nama, niy: penanda.niy }"
          :kanan="{ jabatan: sesi.pengguna?.jabatan || 'Pencetak', nama: sesi.pengguna?.nama_lengkap || '', niy: sesi.pengguna?.niy }" />
      </template>
    </DokumenCetak>
  </div>
</template>
<style scoped>
/* 14.22.0: baris pegawai/santri yang belum/tidak hadir — merah lembut */
.baris-tidak { background: rgb(var(--merah) / 0.1); }
.baris-tidak-cetak { background: #FDECEA; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.ikon-judul { display: grid; place-items: center; height: 3.25rem; width: 3.25rem; flex-shrink: 0; border-radius: 1rem; color: #fff;
  background: linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 65%, #000)); }
@media (min-width: 1024px) { .ikon-judul { height: 4rem; width: 4rem; } }
.kartu-slide {
  position: relative; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; overflow: hidden; border-radius: 1.25rem; padding: 1rem 1rem 1.1rem;
  text-align: left; border: 1px solid color-mix(in srgb, var(--c) 30%, transparent);
  background: linear-gradient(140deg, color-mix(in srgb, var(--c) 18%, rgb(var(--permukaan))), color-mix(in srgb, var(--c2, var(--c)) 6%, rgb(var(--permukaan))));
  box-shadow: inset 4px 0 0 var(--c);
}
.kartu-slide.bisa { cursor: pointer; transition: transform .15s, box-shadow .15s; }
.kartu-slide.bisa:hover { transform: translateY(-2px); box-shadow: inset 4px 0 0 var(--c), 0 10px 24px -14px var(--c); }
.ikon-slide { display: grid; place-items: center; height: 2.75rem; width: 2.75rem; border-radius: .9rem; color: #fff; margin-bottom: .5rem;
  background: linear-gradient(135deg, var(--c), color-mix(in srgb, var(--c) 65%, #000)); }
.angka { font-size: clamp(1.8rem, 3.6vw, 3.6rem); font-weight: 800; line-height: 1.05; color: var(--c); font-variant-numeric: tabular-nums; white-space: nowrap; }
.angka.panjang { font-size: clamp(1.5rem, 2.6vw, 2.7rem); }
.judul { font-size: clamp(.9rem, 1.25vw, 1.35rem); font-weight: 700; line-height: 1.25; }
.ket { font-size: clamp(.72rem, .95vw, 1rem); color: rgb(var(--teks-2)); line-height: 1.3; }
.panah { position: absolute; top: 50%; transform: translateY(-50%); display: none; height: 3rem; width: 3rem; place-items: center; border-radius: 999px;
  background: rgb(var(--permukaan) / .85); border: 1px solid rgb(var(--garis)); box-shadow: 0 6px 18px -10px rgba(0,0,0,.4); }
@media (min-width: 1024px) { .panah { display: grid; } }
.grafik-slide :deep(svg) { max-height: 32vh; }
.titik-aktif { border-color: var(--c); background: color-mix(in srgb, var(--c) 14%, rgb(var(--permukaan))); }
</style>

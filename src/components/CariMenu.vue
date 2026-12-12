<!-- SIMKA PRO | src/components/CariMenu.vue | v1.0 | 14.38.4: pencarian menu dan keperluan di Beranda | 12/12/2026 -->
<script setup>
// Kotak "Cari menu atau keperluan…": mencari di semua menu yang terbuka bagi akun ini (Hak Akses) dan tombol tupoksi,
// termasuk kata sehari-hari (izin, cuti, rapor, slip, hafalan, surat, …). Panah atas/bawah memilih, Enter membuka.
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { PhMagnifyingGlass, PhX, PhArrowElbowDownLeft, PhUserCircle } from '@phosphor-icons/vue'
import { useSesi } from '@/stores/sesi'
import { menuUntuk } from '@/lib/menu'
import { menuCepat } from '@/lib/menuCepat'

defineProps({ placeholder: { type: String, default: 'Cari menu atau keperluan…' } })
const sesi = useSesi(); const router = useRouter()
const q = ref(''); const buka = ref(false); const pilih = ref(0)
// Kata sehari-hari per kode menu (tambahan nama menu)
const KATA = {
  pengajuan: 'izin cuti sakit dinas luar permohonan', izinsantri: 'izin santri keluar pulang perizinan', klinik: 'sakit obat periksa kesehatan',
  penilaian: 'nilai rapor leger ujian kkm', walikelas: 'rapor absensi kelas catatan wali', gurumapel: 'nilai jurnal mengajar mapel',
  tahfizh: 'hafalan setoran juz ujian sertifikasi tahsin quran', musyrif: 'asrama kamar kontrol', gaji: 'slip honor tunjangan',
  keuangan: 'spp tagihan bayar pembayaran santri', persuratan: 'surat masuk keluar disposisi nomor', rekap: 'laporan pelaporan cetak rekap',
  vervalpresensi: 'verifikasi presensi luar area', datapresensi: 'rekap presensi kehadiran pegawai', aturpresensi: 'titik gps pola jadwal kerja sesi',
  jadwalpelajaran: 'roster jadwal mengajar', absensisantri: 'absen hadir kelas halaqah asrama hisbat', disiplin: 'pelanggaran poin sp santri',
  pegawai: 'guru ustadz data pegawai niy kartu', santri: 'nis siswa data santri', security: 'gerbang tamu titipan paket kunjungan',
  rapat: 'undangan notulen musyawarah', berkas: 'sk dokumen unduh', jurnal: 'ceklist kegiatan harian', agenda: 'kegiatan acara kalender',
  pengumuman: 'informasi berita', hakakses: 'izin akses jabatan admin', pengaturan: 'setelan kop logo tema tanda tangan', profil: 'tema akun sandi foto',
  libursantri: 'libur pulang santri', prestasi: 'juara lomba', alumni: 'lulusan', portalwali: 'orang tua wali', tunjangan: 'masa kerja kenaikan',
}
const sumber = computed(() => {
  const d = []; const ada = new Set()
  const tambah = (x) => { if (!ada.has(x.ke)) { ada.add(x.ke); d.push(x) } }
  for (const c of menuCepat(sesi.tugas, { shift: sesi.punyaShift, persuratan: sesi.persuratan, gaji: sesi.gaji, keuangan: sesi.keuangan, beban: sesi.beban, tingkat: (k) => sesi.tingkat(k) }))
    tambah({ kode: c.kode, nama: c.label, ket: c.ket, ikon: c.ikon, warna: c.warna, ke: c.ke, kata: KATA[c.kode] || '' })
  for (const m of menuUntuk(sesi.peran, sesi.ciriMenu)) if (m.kode !== 'beranda')
    tambah({ kode: m.kode, nama: m.nama, ket: m.grup, ikon: m.ikon, warna: m.warna, ke: m.ke, kata: KATA[m.kode] || '' })
  tambah({ kode: 'profil', nama: 'Profil', ket: 'Akun dan tampilan', ikon: PhUserCircle, warna: 'profil', ke: '/profil', kata: KATA.profil })
  return d
})
const normal = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const hasil = computed(() => {
  const k = normal(q.value).trim(); if (!k) return []
  const kata = k.split(/\s+/)
  return sumber.value
    .map((m) => {
      const nama = normal(m.nama); const semua = `${nama} ${normal(m.ket)} ${normal(m.kata)}`
      if (!kata.every((w) => semua.includes(w))) return null
      return { m, skor: nama.startsWith(k) ? 0 : nama.includes(k) ? 1 : 2 }
    })
    .filter(Boolean).sort((a, b) => a.skor - b.skor).slice(0, 8).map((x) => x.m)
})
function buka_(m) { if (!m) return; q.value = ''; buka.value = false; router.push(m.ke) }
function tombol(e) {
  if (e.key === 'ArrowDown') { e.preventDefault(); pilih.value = Math.min(pilih.value + 1, hasil.value.length - 1) }
  else if (e.key === 'ArrowUp') { e.preventDefault(); pilih.value = Math.max(pilih.value - 1, 0) }
  else if (e.key === 'Enter') { e.preventDefault(); buka_(hasil.value[pilih.value]) }
  else if (e.key === 'Escape') { buka.value = false }
}
</script>
<template>
  <div class="relative" @focusout="(e) => { if (!e.currentTarget.contains(e.relatedTarget)) buka = false }">
    <label class="flex h-[50px] items-center gap-2.5 rounded-2xl bg-white px-4 text-[#544245] shadow-apung">
      <PhMagnifyingGlass :size="20" weight="bold" class="shrink-0" />
      <input v-model="q" type="search" :placeholder="placeholder" aria-label="Cari menu atau keperluan" autocomplete="off"
        class="min-w-0 flex-1 border-0 bg-transparent text-[15px] text-[#1F1416] outline-none placeholder:text-[#705E61]"
        role="combobox" :aria-expanded="buka && hasil.length > 0" aria-controls="hasil-cari-menu"
        @input="buka = true; pilih = 0" @focus="buka = true" @keydown="tombol" />
      <button v-if="q" type="button" class="grid h-8 w-8 place-items-center rounded-full text-[#705E61] hover:bg-black/5" aria-label="Hapus pencarian" @click="q = ''"><PhX :size="18" /></button>
    </label>
    <ul v-if="buka && q.trim()" id="hasil-cari-menu" role="listbox"
      class="absolute inset-x-0 top-[56px] z-30 max-h-[60vh] overflow-auto rounded-2xl border border-garis bg-permukaan p-1.5 text-teks shadow-apung">
      <li v-for="(m, i) in hasil" :key="m.ke" role="option" :aria-selected="pilih === i" :class="'w-' + m.warna">
        <button type="button" :class="['flex min-h-[52px] w-full items-center gap-3 rounded-xl px-2.5 text-left', pilih === i ? 'bg-permukaan2' : 'hover:bg-permukaan2']"
          @mouseenter="pilih = i" @click="buka_(m)">
          <span class="ikon-3d h-10 w-10 rounded-xl"><component :is="m.ikon" :size="22" weight="duotone" /></span>
          <span class="min-w-0 flex-1"><span class="block truncate text-sm font-bold">{{ m.nama }}</span><span class="block truncate text-xs text-teks3">{{ m.ket }}</span></span>
          <PhArrowElbowDownLeft v-if="pilih === i" :size="16" class="shrink-0 text-teks3" aria-hidden="true" />
        </button>
      </li>
      <li v-if="!hasil.length" class="px-3 py-4 text-center text-sm text-teks3">Tidak ada menu yang cocok dengan "{{ q }}".</li>
    </ul>
  </div>
</template>
<style scoped>
input[type='search']::-webkit-search-cancel-button { display: none; }
</style>

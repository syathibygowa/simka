<!-- SIMKA PRO | src/components/cetak/DokumenCetak.vue | v1.11 | 14.38.10: pratinjau dengan BilahPratinjau (perbesaran, unduh PDF), judul tanpa teks Pratinjau dan keterangan kertas | 12/12/2026 -->
<script setup>
// Kerangka dokumen cetak F4: kop surat, judul, isi (slot), tanda tangan, catatan cetak.
// Pratinjau tampil sebagai jendela munculan (pop-up) dengan tombol Cetak dan Tutup.
// Dokumen selalu dipindah ke <body>, sehingga saat dicetak hanya dokumen yang tampil.
import { computed, ref, watch, onBeforeUnmount, provide } from 'vue'
import { formatPanjang, formatJam, sekarang } from '@/lib/tanggal'
import { useLembaga } from '@/stores/lembaga'
import { useSesi } from '@/stores/sesi'
import { useKelompokSantri } from '@/stores/kelompokSantri'
import { susunAturan } from '@/lib/aturanCetak'
import KopSurat from './KopSurat.vue'
import { namaDariJudul, pasangJudul, lepasJudul } from '@/lib/namaBerkas'
import { usePratinjauBerhalaman } from '@/lib/halamanPratinjau'
import BilahPratinjau from './BilahPratinjau.vue'

const lembaga = useLembaga()
lembaga.muat()
const pratinjau = defineModel('pratinjau', { type: Boolean, default: false })
const props = defineProps({
  kop: { type: String, default: 'pondok' }, judul: String, subjudul: String, nomor: String, pencetak: String,
  kopData: { type: Object, default: null }, // draf kop (cetak uji dari Pengaturan)
  mendatar: Boolean,                        // kertas F4 mendatar (330 × 215 mm) untuk tabel lebar
  sembunyikanJudul: Boolean,                // surat resmi: judul disusun sendiri (judul tetap tampil di bilah pratinjau)
  tanpaCatatan: Boolean,                    // surat resmi: tanpa baris "Dicetak melalui SIMKA PRO…"
  namaBerkas: String,                       // nama berkas PDF: "Nama pegawai/santri/bidang - Dokumen - Periode"; bawaan dari judul, subjudul, nomor
  jenis: String,                            // 14.15.0: kode dokumen di katalog lib/aturanCetak.js → kop dan penanda tangan dari Setelan
  konteks: { type: Object, default: null }, // { jenjang, groupIds, kelompok: { jenis, jenjang }, pengasuh, pihak, pembuat }
})
// 14.15.0: aturan kop dan penanda tangan terpusat; TandaTangan di dalam dokumen membacanya lewat provide/inject
const sesiPengguna = useSesi(); const kelS = useKelompokSantri()
// groupIds: jenjang dokumen = jenjang kelas-kelas tersebut bila semuanya satu jenjang
watch(() => (props.jenis && props.konteks?.groupIds?.length) || 0, (n) => { if (n && !kelS.daftar.length && !kelS.memuat) kelS.muat().catch(() => {}) }, { immediate: true })
const konteksAkhir = computed(() => {
  const k = { ...(props.konteks || {}) }
  if (!k.jenjang && k.groupIds?.length) {
    const js = [...new Set(k.groupIds.map((id) => kelS.cari(id)).filter((g) => g?.jenis === 'kelas' && g.jenjang).map((g) => g.jenjang))]
    if (js.length === 1) k.jenjang = js[0]
  }
  return k
})
const aturan = computed(() => (props.jenis ? susunAturan(props.jenis, { rules: lembaga.signer_rules, signatories: lembaga.signatories,
  letterheads: lembaga.letterheads, konteks: konteksAkhir.value, pengguna: sesiPengguna.pengguna }) : null))
provide('aturanCetak', aturan)
const kopAkhir = computed(() => aturan.value ? aturan.value.kop(props.kop) : props.kop)
// Nama berkas bawaan: <bidang/kelompok dari subjudul> - Judul - Nomor - <periode bulan dari tanggal di subjudul, atau bulan cetak>
const nama = computed(() => props.namaBerkas || namaDariJudul(props.judul, props.subjudul, props.nomor))
// Cetak langsung tanpa pratinjau: pasang nama bila tidak ada dokumen lain yang sedang dipratinjau
let dipasang = false
const sebelumCetak = () => { if (pratinjau.value || !document.querySelector('.cetak-saja.tampil')) pasangJudul(nama.value) }
const sesudahCetak = () => { if (!pratinjau.value) lepasJudul() }
addEventListener('beforeprint', sebelumCetak); addEventListener('afterprint', sesudahCetak)
const dicetak = computed(() => {
  const s = sekarang()
  const t = `Dicetak melalui SIMKA PRO pada ${formatPanjang(s)} pukul ${formatJam(s)} WITA${props.pencetak ? ' oleh ' + props.pencetak : ''}`
  return t.endsWith('.') ? t : t + '.'
})

// Skala lembar diatur BilahPratinjau (pas lebar, satu halaman, perbesar/perkecil)
const skala = ref(1)
const esc = (e) => e.key === 'Escape' && (pratinjau.value = false)
watch(pratinjau, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  if (v) { addEventListener('keydown', esc); pasangJudul(nama.value); dipasang = true } else { removeEventListener('keydown', esc); if (dipasang) { lepasJudul(); dipasang = false } }
}, { immediate: true })
watch(nama, (n) => { if (pratinjau.value) pasangJudul(n) })
onBeforeUnmount(() => { document.body.style.overflow = ''; removeEventListener('keydown', esc); removeEventListener('beforeprint', sebelumCetak); removeEventListener('afterprint', sesudahCetak); if (dipasang) lepasJudul() })
const cetak = () => window.print()
// Pratinjau berhalaman: dokumen asli disembunyikan, yang tampil lembar-lembar F4 hasil pemenggalan
const sumber = ref(null); const tujuan = ref(null)
const { jumlah: jumlahHal, gagal: halGagal } = usePratinjauBerhalaman(pratinjau, sumber, tujuan)
</script>
<template>
  <Teleport to="body">
    <div :class="['cetak-saja', pratinjau && 'tampil munculan']" :role="pratinjau ? 'dialog' : undefined" :aria-modal="pratinjau || undefined" :aria-label="pratinjau ? 'Pratinjau ' + judul : undefined">
      <BilahPratinjau v-if="pratinjau" v-model:skala="skala" :judul="judul" :nama-berkas="nama" :mendatar="mendatar" :siap="!!jumlahHal || halGagal"
        :wadah="() => (halGagal ? sumber : tujuan)" @cetak="cetak" @tutup="pratinjau = false" />
      <div :class="pratinjau && 'gulir-munculan'">
        <div v-if="pratinjau" ref="tujuan" class="tumpuk-halaman layar-saja" :style="{ '--skala': skala }" />
        <div ref="sumber" :class="pratinjau && !halGagal && 'sumber-halaman'" :style="pratinjau && halGagal ? { zoom: skala } : null">
        <article :class="['dok lembar-f4', mendatar && 'mendatar']">
          <!-- Tabel tata halaman: tfoot berulang di setiap halaman menyediakan ruang untuk catatan validasi di kaki halaman -->
          <table class="tata-halaman"><tbody><tr><td>
            <KopSurat :kop="kopData || lembaga.kop(kopAkhir)" :kode="kopAkhir" :mendatar="mendatar" />
            <h1 v-if="!sembunyikanJudul" class="judul-dok">{{ judul }}</h1>
            <p v-if="nomor && !sembunyikanJudul" class="subjudul-dok">Nomor: {{ nomor }}</p>
            <p v-if="subjudul" class="subjudul-dok">{{ subjudul }}</p>
            <slot />
            <slot name="ttd" />
            <p v-if="!tanpaCatatan && lembaga.catatanCetak" class="catatan-cetak kaki-cetak">{{ dicetak }}</p>
          </td></tr></tbody><tfoot><tr><td><div class="ruang-kaki" /></td></tr></tfoot></table>
        </article>
        </div>
      </div>
    </div>
  </Teleport>
</template>
<style>
@media screen {
  .munculan { position: fixed; inset: 0; z-index: 80; display: flex !important; flex-direction: column; background: rgba(20, 12, 14, .95); }
  .gulir-munculan { flex: 1; overflow: auto; padding: 16px; position: relative; }
  .munculan .lembar-f4 { margin: 0 auto; }
  .lembar-f4.mendatar { width: 330mm; min-height: 215mm; }
}
@media print {
  .munculan { position: static !important; background: none !important; }
  .gulir-munculan { padding: 0 !important; overflow: visible !important; }
  .lembar-f4 { zoom: 1 !important; }
  .dok.mendatar { page: mendatar; }
}
@page mendatar { size: 330mm 215mm; margin: 20mm; }
</style>

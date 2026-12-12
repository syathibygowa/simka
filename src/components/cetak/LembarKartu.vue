<!-- SIMKA PRO | src/components/cetak/LembarKartu.vue | v2.4 | 14.38.10: pratinjau dengan BilahPratinjau (perbesaran, unduh PDF), judul tanpa teks Pratinjau dan keterangan kertas | 12/12/2026 -->
<script setup>
// Lembar cetak kartu pegawai TEGAK (54 × 85,6 mm) di kertas F4 (215 × 330 mm, margin 2 cm).
// Mode bolak-balik: 9 kartu per halaman (3 kolom × 3 baris); halaman belakang dicerminkan per baris (balik tepi panjang).
// Mode berdampingan: depan dan belakang satu pegawai bersebelahan, 3 pegawai per halaman (dilipat atau ditempel).
// v2.1: jenis="santri" mencetak kartu pelajar (foto berdasarkan student_id).
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import BilahPratinjau from './BilahPratinjau.vue'
import { usePratinjauBerhalaman } from '@/lib/halamanPratinjau'
import { namaBerkas, pasangJudul, lepasJudul, periodeBulan } from '@/lib/namaBerkas'
import KartuPegawai from '@/components/KartuPegawai.vue'
import KartuSantri from '@/components/KartuSantri.vue'

const pratinjau = defineModel('pratinjau', { type: Boolean, default: false })
const props = defineProps({
  kartu: { type: Array, default: () => [] }, foto: { type: Object, default: () => ({}) },
  identitas: Object, direktur: Object, mode: { type: String, default: 'berdampingan' }, // 'berdampingan' | 'bolak_balik'
  jenis: { type: String, default: 'pegawai' }, // 'pegawai' | 'santri'
})
const PER = 9; const KOLOM = 3
const santri = computed(() => props.jenis === 'santri')
const nama = computed(() => (santri.value ? 'kartu pelajar' : 'kartu pegawai'))
const idOf = (d) => (santri.value ? d.student_id : d.employee_id)
const halaman = computed(() => {
  const k = props.kartu; const out = []
  if (props.mode === 'berdampingan') {
    for (let i = 0; i < k.length; i += 3) out.push({ judul: 'Depan dan belakang', dua: true, sel: k.slice(i, i + 3).flatMap((d) => [{ d, sisi: 'depan' }, { d, sisi: 'belakang' }]) })
    return out
  }
  for (let i = 0; i < k.length; i += PER) {
    const grup = k.slice(i, i + PER)
    out.push({ judul: `Sisi depan (halaman ${out.length / 2 + 1})`, sel: grup.map((d) => ({ d, sisi: 'depan' })) })
    const belakang = []
    for (let r = 0; r < grup.length; r += KOLOM) { const baris = grup.slice(r, r + KOLOM); while (baris.length < KOLOM) baris.push(null); baris.reverse().forEach((d) => belakang.push(d ? { d, sisi: 'belakang' } : null)) }
    out.push({ judul: `Sisi belakang (halaman ${(out.length - 1) / 2 + 1}) – dicerminkan untuk cetak bolak-balik`, sel: belakang })
  }
  return out
})
let dipasang = false
const namaPdf = computed(() => namaBerkas(props.kartu.length === 1 ? props.kartu[0].nama : `${props.kartu.length} ${santri.value ? 'santri' : 'pegawai'}`, santri.value ? 'Kartu Pelajar' : 'Kartu Pegawai', props.kartu.length === 1 ? '' : periodeBulan()))
const skala = ref(1)
const cetak = () => window.print()
const sumber = ref(null); const tujuan = ref(null)
const { jumlah: jumlahHal, gagal: halGagal } = usePratinjauBerhalaman(pratinjau, sumber, tujuan)
const esc = (e) => e.key === 'Escape' && (pratinjau.value = false)
watch(pratinjau, (v) => {
  document.body.style.overflow = v ? 'hidden' : ''
  if (v) { addEventListener('keydown', esc); pasangJudul(namaPdf.value); dipasang = true } else { removeEventListener('keydown', esc); if (dipasang) { lepasJudul(); dipasang = false } }
}, { immediate: true })
onBeforeUnmount(() => { document.body.style.overflow = ''; removeEventListener('keydown', esc); if (dipasang) lepasJudul() })
</script>
<template>
  <Teleport to="body">
    <div :class="['cetak-saja', pratinjau && 'tampil munculan']" :role="pratinjau ? 'dialog' : undefined" :aria-modal="pratinjau || undefined" :aria-label="pratinjau ? 'Pratinjau ' + nama : undefined">
      <BilahPratinjau v-if="pratinjau" v-model:skala="skala" :judul="`${santri ? 'Kartu Pelajar' : 'Kartu Pegawai'} (${kartu.length})`" :nama-berkas="namaPdf"
        :siap="!!jumlahHal || halGagal" :wadah="() => (halGagal ? sumber : tujuan)" @cetak="cetak" @tutup="pratinjau = false" />
      <div :class="pratinjau && 'gulir-munculan'">
        <div v-if="pratinjau" ref="tujuan" class="tumpuk-halaman layar-saja" :style="{ '--skala': skala }" />
        <div ref="sumber" :class="pratinjau && !halGagal && 'sumber-halaman'" :style="pratinjau && halGagal ? { zoom: skala } : null">
        <section v-for="(h, i) in halaman" :key="i" class="lembar-f4 halaman-kartu">
          <p class="judul-lembar">{{ santri ? 'Kartu Pelajar' : 'Kartu Pegawai' }} · {{ h.judul }} · potong mengikuti garis tepi kartu</p>
          <div :class="['kisi', h.dua && 'dua']">
            <div v-for="(s, j) in h.sel" :key="j" class="sel">
              <component :is="santri ? KartuSantri : KartuPegawai" v-if="s" :d="s.d" :sisi="s.sisi" :foto="foto[idOf(s.d)]" :identitas="identitas" :direktur="direktur" />
            </div>
          </div>
        </section>
        </div>
      </div>
    </div>
  </Teleport>
</template>
<style>
.halaman-kartu { background: #fff; color: #000; }
.halaman-kartu .judul-lembar { margin: 0 0 3mm; font: 7.5pt Arial, sans-serif; color: #555; }
.halaman-kartu .kisi { display: grid; grid-template-columns: repeat(3, 54mm); grid-auto-rows: 85.6mm; gap: 3mm 4mm; justify-content: center; }
.halaman-kartu .kisi.dua { grid-template-columns: repeat(2, 54mm); gap: 3mm 0.6mm; }
.halaman-kartu .sel { width: 54mm; height: 85.6mm; outline: 0.2mm dashed #bbb; outline-offset: 0.3mm; }
@media screen { .munculan .halaman-kartu { margin: 0 auto 16px; } }
@media print {
  .halaman-kartu { break-after: page; }
  .halaman-kartu:last-child { break-after: auto; }
  .halaman-kartu .kartu-p { box-shadow: none; }
}
</style>

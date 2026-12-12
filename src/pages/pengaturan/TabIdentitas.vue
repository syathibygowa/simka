<!-- SIMKA PRO | src/pages/pengaturan/TabIdentitas.vue | v1.3 | 14.38.3: warna tema mengikuti pilihan pengguna | 12/12/2026 -->
<script setup>
import { WARNA_TEMA } from '@/stores/tema'
import { ref } from 'vue'
import { PhFloppyDisk, PhCopySimple } from '@phosphor-icons/vue'
import { useLembaga } from '@/stores/lembaga'
import { useUI } from '@/stores/ui'

const lembaga = useLembaga(); const ui = useUI()
const f = ref({ tema_bawaan: 'merah', ...lembaga.identitas })
const proses = ref(false); const menyalin = ref('')

const ISIAN = [
  { k: 'nama_lengkap', l: 'Nama lembaga lengkap', lebar: true },
  { k: 'nama_yayasan', l: 'Nama yayasan', lebar: true, ket: 'Tampil di kepala sertifikat tahfizh dan sertifikat penghargaan, mis. Yayasan Pesantren Imam Asysyatiby (YPIA) Wahdah Islamiyah' },
  { k: 'nama_singkat', l: 'Nama singkat' }, { k: 'tagline', l: 'Tagline' },
  { k: 'npsn', l: 'NPSN', angka: true }, { k: 'nspp', l: 'NSPP', angka: true },
  { k: 'telepon', l: 'Telepon/WA kantor', angka: true }, { k: 'email', l: 'Email lembaga', jenis: 'email' },
  { k: 'kota_surat', l: 'Kota pada tanggal surat', ket: 'Contoh: Gowa → "Gowa, 03 Oktober 2026"' },
  { k: 'alamat', l: 'Alamat lengkap', lebar: true, panjang: true },
]
// Logo lembaga dikelola di tab Logo (daftar terpusat); di sini hanya ikon aplikasi.
const LOGO = [{ k: 'ikon_url', l: 'Ikon aplikasi SIMKA PRO' }]

async function simpan() {
  if (!f.value.nama_lengkap?.trim()) { ui.toast('Nama lembaga lengkap wajib diisi.', 'galat'); return }
  proses.value = true
  try { await lembaga.simpanPengaturan('identitas', f.value); ui.toast('Data lembaga disimpan.') }
  catch (e) { ui.toast(e.message, 'galat') } finally { proses.value = false }
}
async function salin(k) {
  if (!/^https:\/\//.test(f.value[k] || '')) { ui.toast('Tempel tautan gambar yang diawali https:// terlebih dahulu.', 'galat'); return }
  menyalin.value = k
  try { f.value[k] = await lembaga.salinLogo(f.value[k], k.replace('_url', '')); ui.toast('Logo disalin ke penyimpanan sistem. Tekan Simpan perubahan.') }
  catch (e) { ui.toast(e.message, 'galat') } finally { menyalin.value = '' }
}
</script>
<template>
  <form class="space-y-4" @submit.prevent="simpan">
    <div class="kartu grid gap-4 p-5 sm:grid-cols-2">
      <div v-for="i in ISIAN" :key="i.k" :class="i.lebar && 'sm:col-span-2'">
        <label class="label-isian" :for="'id-' + i.k">{{ i.l }}</label>
        <textarea v-if="i.panjang" :id="'id-' + i.k" v-model="f[i.k]" rows="2" class="isian py-3" />
        <input v-else :id="'id-' + i.k" v-model="f[i.k]" :type="i.jenis || 'text'" :inputmode="i.angka ? 'numeric' : undefined" class="isian" />
        <p v-if="i.ket" class="mt-1 text-xs text-teks3">{{ i.ket }}</p>
      </div>
    </div>

    <div class="kartu p-5">
      <h3 class="judul-bagian">Ikon aplikasi</h3>
      <p class="mb-4 text-sm text-teks3">Ikon tab peramban dan layar utama HP. Logo pondok, yayasan, Wustha, SMA, Kemenag, dan Diknas diatur di tab Logo.</p>
      <div class="space-y-4">
        <div v-for="g in LOGO" :key="g.k" class="flex flex-wrap items-end gap-3">
          <span class="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-garis bg-white">
            <img v-if="f[g.k]" :src="f[g.k]" :alt="g.l" class="max-h-14 max-w-14 object-contain" />
          </span>
          <div class="min-w-[220px] flex-1">
            <label class="label-isian" :for="'lg-' + g.k">{{ g.l }}</label>
            <input :id="'lg-' + g.k" v-model="f[g.k]" class="isian" placeholder="https://…" />
          </div>
          <button type="button" class="tombol-garis" :disabled="menyalin === g.k" @click="salin(g.k)">
            <PhCopySimple :size="20" weight="duotone" /> {{ menyalin === g.k ? 'Menyalin…' : 'Salin ke sistem' }}
          </button>
        </div>
      </div>
    </div>

    <div class="kartu p-5">
      <h3 class="judul-bagian">Tema bawaan aplikasi</h3>
      <p class="mb-4 text-sm text-teks3">Dipakai di halaman masuk, Portal Wali, dan oleh pegawai yang belum memilih warna sendiri di Profil → Tampilan.</p>
      <div class="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Tema bawaan aplikasi">
        <label v-for="w in WARNA_TEMA" :key="w.k" :class="['flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm font-semibold', (f.tema_bawaan || 'merah') === w.k ? 'border-utama bg-permukaan2' : 'border-garis']">
          <input v-model="f.tema_bawaan" type="radio" :value="w.k" class="h-5 w-5 accent-[var(--tab-aktif)]" />
          <span class="h-5 w-5 rounded-full" :style="{ background: w.isi }" aria-hidden="true" /> {{ w.n }}
        </label>
      </div>
    </div>

    <div class="flex justify-end">
      <button class="tombol-utama" :disabled="proses"><PhFloppyDisk :size="20" weight="duotone" /> {{ proses ? 'Menyimpan…' : 'Simpan perubahan' }}</button>
    </div>
  </form>
</template>

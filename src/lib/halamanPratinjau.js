// SIMKA PRO | src/lib/halamanPratinjau.js | v1.0 | 14.38.1: pratinjau berhalaman seukuran kertas F4 | 12/12/2026
// Pratinjau cetak yang tampil sebagai lembar-lembar kertas F4 terpisah (bukan satu lembar memanjang).
// Dokumen asli (sumber) tetap ada di halaman, disembunyikan saat pratinjau, dan tetap dipakai saat dicetak.
// Dari sumber itu disusun bingkai-bingkai halaman: tinggi persis F4 (330 mm; mendatar 215 mm), margin 2 cm,
// pemenggalan tidak membelah baris tabel/paragraf/tanda tangan, kepala tabel data (thead) diulang di halaman
// lanjutan seperti hasil cetak peramban, dan catatan kaki (validasi/dicetak) tampil di dasar setiap halaman.
import { ref, watch, nextTick, onBeforeUnmount } from 'vue'

const MM = 96 / 25.4
// Unsur yang tidak boleh terbelah di batas halaman
const ATOM = 'tr, p, li, h1, h2, h3, h4, h5, h6, img, svg, blockquote, pre, dt, dd, .kop, .ttd, .ttd-rapor, .kotak, .sampul'
const KAKI = '.catatan-validasi, .kaki-cetak'
const TATA = ':scope > table.tata-halaman, :scope > table.tata-rapor'

function ukurLembar(lembar) {
  const mendatar = lembar.classList.contains('mendatar') || !!lembar.closest('.mendatar')
  const tinggi = (mendatar ? 215 : 330) * MM
  const tata = lembar.querySelector(TATA)
  const isi = tata || lembar
  const atas = isi.getBoundingClientRect().top
  const y = (el) => { const r = el.getBoundingClientRect(); return { t: r.top - atas, b: r.bottom - atas, h: r.height } }
  const tbody = tata?.tBodies?.[0]
  const akhir = tbody ? y(tbody).b : (isi === lembar ? lembar.scrollHeight - 40 * MM : y(isi).b)
  const ruangKaki = tata?.querySelector(':scope > tfoot')?.getBoundingClientRect().height || 0
  const muat = tinggi - 40 * MM - ruangKaki

  const diKaki = (el) => el.closest(KAKI) || (tata && el.closest('tfoot')?.parentElement === tata)
  const barisTata = tata ? new Set(tata.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr')) : new Set()
  const atom = []
  isi.querySelectorAll(ATOM).forEach((el) => {
    if (barisTata.has(el) || diKaki(el)) return
    const r = y(el); if (r.h > 0) atom.push(r)
  })
  atom.sort((a, b) => a.t - b.t)
  // Gabungkan rentang yang bertumpuk (unsur bersarang) menjadi blok utuh
  const blok = []
  for (const a of atom) {
    const akhirBlok = blok[blok.length - 1]
    if (akhirBlok && a.t < akhirBlok.b - 0.5) akhirBlok.b = Math.max(akhirBlok.b, a.b)
    else blok.push({ t: a.t, b: a.b })
  }
  // Pemenggalan paksa (lampiran surat, bagian berhalaman baru)
  const paksa = []
  isi.querySelectorAll('[style*="break-"], .lampiran-surat').forEach((el) => {
    const g = getComputedStyle(el); const r = y(el)
    if (g.breakBefore === 'page' || g.pageBreakBefore === 'always') paksa.push(r.t)
    if (g.breakAfter === 'page' || g.pageBreakAfter === 'always') paksa.push(r.b)
  })
  paksa.sort((a, b) => a - b)
  // Tabel data berkepala: peramban mengulang thead bila tabel terpenggal di antara barisnya.
  // Tabel tata letak (tata-halaman/tata-rapor, satu baris besar) tidak diulang kepalanya oleh peramban saat dicetak.
  const tabel = [...isi.querySelectorAll('table')].filter((t) => t !== tata && t.tHead && t.tBodies.length && !diKaki(t))
    .map((t) => ({ el: t, ...y(t), kepala: t.tHead.getBoundingClientRect().height, lebar: t.getBoundingClientRect().width, isiAtas: y(t.tBodies[0]).t }))

  const halaman = []
  let mulai = 0
  for (let jaga = 0; mulai < akhir - 1 && jaga < 200; jaga++) {
    const kepala = halaman.length ? tabel.filter((x) => x.isiAtas < mulai - 0.5 && x.b > mulai + 0.5).sort((a, b) => a.t - b.t) : []
    const tinggiKepala = kepala.reduce((s, x) => s + x.kepala, 0)
    let batas = mulai + Math.max(muat - tinggiKepala, 40 * MM)
    const pk = paksa.find((p) => p > mulai + 1 && p < batas)
    let potong
    if (pk != null) potong = pk
    else if (batas >= akhir) potong = akhir
    else {
      const dalam = blok.find((k) => k.t < batas && k.b > batas)
      if (!dalam) { const sebelum = blok.filter((k) => k.b <= batas && k.b > mulai); potong = sebelum.length ? sebelum[sebelum.length - 1].b : batas }
      else potong = dalam.t > mulai + 1 ? dalam.t : batas // unsur lebih tinggi dari satu halaman: terpaksa dibelah
    }
    halaman.push({ mulai, potong, kepala })
    // Halaman berikutnya dimulai pada unsur berikutnya (spasi kosong di batas halaman dilewati)
    const lanjut = blok.find((k) => k.t >= potong - 0.5)
    mulai = Math.max(potong, Math.min(lanjut ? lanjut.t : potong, potong + 12 * MM))
  }
  if (!halaman.length) halaman.push({ mulai: 0, potong: Math.max(akhir, 1), kepala: [] })
  return { lembar, isi, tinggi, halaman, mendatar }
}

function bangunBingkai(u, no, total) {
  const { lembar, isi, tinggi, halaman, mendatar } = u
  return halaman.map((h, i) => {
    const bingkai = document.createElement('div')
    bingkai.className = lembar.className + ' halaman-pratinjau' + (mendatar ? ' mendatar' : '')
    bingkai.style.height = tinggi + 'px'
    for (const k of h.kepala) {
      const t = k.el.cloneNode(false); t.style.width = k.lebar + 'px'; t.style.margin = '0'
      const cg = k.el.querySelectorAll(':scope > colgroup')
      if (cg.length) cg.forEach((c) => t.append(c.cloneNode(true)))
      else {
        // Lebar kolom disalin dari baris tanpa sel gabungan agar kepala ulangan sejajar dengan isi tabel
        const baris = [...k.el.rows].slice(0, 12).filter((r) => [...r.cells].every((c) => c.colSpan === 1)).sort((a, b) => b.cells.length - a.cells.length)[0]
        if (baris) { const c = document.createElement('colgroup'); for (const sel of baris.cells) { const col = document.createElement('col'); col.style.width = sel.getBoundingClientRect().width + 'px'; c.append(col) } t.append(c); t.style.tableLayout = 'fixed' }
      }
      t.append(k.el.tHead.cloneNode(true)); bingkai.append(t)
    }
    const jendela = document.createElement('div'); jendela.className = 'jendela-halaman'
    jendela.style.height = Math.max(h.potong - h.mulai, 0) + 'px'
    const klon = isi.cloneNode(true); klon.style.marginTop = -h.mulai + 'px'
    klon.querySelectorAll(KAKI).forEach((el) => el.remove())
    jendela.append(klon); bingkai.append(jendela)
    lembar.querySelectorAll(KAKI).forEach((el) => bingkai.append(el.cloneNode(true)))
    const label = document.createElement('p'); label.className = 'nomor-halaman'
    label.textContent = `Halaman ${no + i} dari ${total}`
    // Diperkecil dengan transform (bukan zoom) agar tata letak teks sama persis dengan lembar sumber yang diukur
    const lebar = (mendatar ? 330 : 215) * MM
    const skala = document.createElement('div'); skala.className = 'skala-halaman'
    skala.style.width = `calc(${lebar}px * var(--skala, 1))`; skala.style.height = `calc(${tinggi}px * var(--skala, 1))`
    skala.append(bingkai)
    const sel = document.createElement('div'); sel.className = 'sel-halaman'; sel.append(skala, label)
    return sel
  })
}

/**
 * aktif: ref boolean pratinjau terbuka; sumber: ref elemen berisi .lembar-f4 asli; tujuan: ref wadah bingkai.
 * Mengembalikan { jumlah, gagal }. Bila penyusunan gagal, sumber ditampilkan apa adanya (gagal = true).
 */
export function usePratinjauBerhalaman(aktif, sumber, tujuan) {
  const jumlah = ref(0); const gagal = ref(false)
  let ro = null; let mo = null; let tunda = null
  const susun = () => {
    clearTimeout(tunda); tunda = null
    const s = sumber.value; const d = tujuan.value
    if (!aktif.value || !s || !d) return
    try {
      const lembar = [...s.querySelectorAll('.lembar-f4')].filter((el) => !el.closest('.halaman-pratinjau'))
      const ukuran = lembar.map(ukurLembar)
      const total = ukuran.reduce((n, u) => n + u.halaman.length, 0)
      let no = 1; const sel = []
      for (const u of ukuran) { sel.push(...bangunBingkai(u, no, total)); no += u.halaman.length }
      d.replaceChildren(...sel); jumlah.value = total; gagal.value = false
    } catch (e) { console.error('Pratinjau berhalaman gagal disusun', e); d.replaceChildren(); gagal.value = true }
  }
  const jadwal = () => { clearTimeout(tunda); tunda = setTimeout(susun, 150) }
  const lepas = () => { ro?.disconnect(); mo?.disconnect(); ro = mo = null; clearTimeout(tunda) }
  watch(aktif, async (v) => {
    lepas()
    if (!v) { jumlah.value = 0; return }
    await nextTick(); susun()
    const s = sumber.value; if (!s) return
    ro = new ResizeObserver(jadwal); s.querySelectorAll('.lembar-f4').forEach((el) => ro.observe(el))
    mo = new MutationObserver(() => { s.querySelectorAll('.lembar-f4').forEach((el) => ro.observe(el)); jadwal() })
    mo.observe(s, { subtree: true, childList: true, characterData: true, attributes: true })
    document.fonts?.ready.then(jadwal)
  }, { immediate: true, flush: 'post' })
  onBeforeUnmount(lepas)
  return { jumlah, gagal }
}

// SIMKA PRO | src/lib/unduhPdf.js | v1.1 | 14.38.15: gambar dari situs luar (logo kop, tanda air) ditanam dulu agar ikut masuk PDF | 16/12/2026
// Setiap lembar pratinjau (bingkai halaman F4 dari halamanPratinjau.js, atau .lembar-f4 bila tidak berhalaman)
// digambar ulang sebagai gambar beresolusi tinggi lalu disusun menjadi PDF berukuran F4 (215 × 330 mm; mendatar 330 × 215 mm).
// Pustaka dimuat hanya saat tombol Unduh PDF diketuk agar aplikasi tetap ringan.
const MM = 96 / 25.4

// ---------- 14.38.15: gambar dari situs luar ditanam sebagai data URL ----------
// Penyusun PDF tidak selalu dapat memuat gambar dari alamat luar (mis. logo di i.ibb.co pada tanda air ::after),
// sehingga sebelum digambar setiap gambar luar diunduh lalu diganti data URL sementara, dan dikembalikan sesudahnya.
const tembolok = new Map()
const bacaBlob = (b) => new Promise((ok, gagal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = gagal; r.readAsDataURL(b) })
async function keDataUrl(url) {
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url
  if (tembolok.has(url)) return tembolok.get(url)
  let hasil = null
  try { const res = await fetch(url, { mode: 'cors', cache: 'force-cache' }); if (res.ok) hasil = await bacaBlob(await res.blob()) } catch { /* coba cara kedua */ }
  if (!hasil) {
    hasil = await new Promise((ok) => {
      const img = new Image(); img.crossOrigin = 'anonymous'
      img.onload = () => { try { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); ok(c.toDataURL('image/png')) } catch { ok(null) } }
      img.onerror = () => ok(null); img.src = url
    })
  }
  tembolok.set(url, hasil); return hasil
}
const luar = (u) => /^https?:\/\//i.test(u || '') && !u.startsWith(location.origin)
/** Tanam gambar luar di dalam wadah; mengembalikan fungsi pemulih dan jumlah gambar yang gagal. */
async function tanamGambar(wadah) {
  const pulih = []; let gagal = 0
  for (const img of wadah.querySelectorAll('img')) {
    const asal = img.getAttribute('src'); if (!luar(asal)) continue
    const d = await keDataUrl(asal); if (!d) { gagal++; continue }
    img.setAttribute('src', d); pulih.push(() => img.setAttribute('src', asal))
  }
  // Tanda air rapor (variabel --air-url pada pembungkus .ada-tanda-air)
  const air = wadah.closest('.ada-tanda-air') || wadah.querySelector('.ada-tanda-air')
  const v = air && getComputedStyle(air).getPropertyValue('--air-url')
  const m = v && v.match(/url\(["']?(.*?)["']?\)/)
  if (m && luar(m[1])) {
    const d = await keDataUrl(m[1])
    if (d) { const lama = air.style.getPropertyValue('--air-url'); air.style.setProperty('--air-url', `url("${d}")`); pulih.push(() => air.style.setProperty('--air-url', lama)) } else gagal++
  }
  if (pulih.length) await new Promise((r) => setTimeout(r, 150))
  return { pulih: () => pulih.forEach((f) => f()), gagal }
}

/** Nama berkas aman: huruf, angka, spasi, titik, garis bawah, tanda hubung. */
export const namaBerkasPdf = (judul) => `${String(judul || 'Dokumen SIMKA PRO').replace(/[^\p{L}\p{N} ._-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Dokumen SIMKA PRO'}.pdf`

/**
 * wadah: elemen berisi bingkai .halaman-pratinjau (atau .lembar-f4); judul: nama berkas; kemajuan(i, n): opsional.
 */
export async function unduhPdf(wadah, judul, kemajuan) {
  if (!wadah) throw new Error('Pratinjau belum siap.')
  let lembar = [...wadah.querySelectorAll('.halaman-pratinjau')]
  if (!lembar.length) lembar = [...wadah.querySelectorAll('.lembar-f4')]
  lembar = lembar.filter((el) => el.offsetWidth > 0)
  if (!lembar.length) throw new Error('Tidak ada halaman untuk diunduh.')
  const [{ domToCanvas }, { jsPDF }] = await Promise.all([import('modern-screenshot'), import('jspdf')])
  if (document.fonts?.ready) await document.fonts.ready
  const tanam = await tanamGambar(wadah)
  let pdf = null
  try {
  for (let i = 0; i < lembar.length; i++) {
    kemajuan?.(i + 1, lembar.length)
    const el = lembar[i]
    const mendatar = el.classList.contains('mendatar') || !!el.closest('.mendatar')
    const w = mendatar ? 330 : 215; const h = mendatar ? 215 : 330
    const lebarPx = Math.round(w * MM)
    // Lembar tanpa pemenggalan bisa lebih panjang dari satu halaman: ambil tinggi aslinya lalu dipotong per F4
    const tinggiPx = el.classList.contains('halaman-pratinjau') ? Math.round(h * MM) : Math.max(Math.round(h * MM), el.scrollHeight)
    const kanvas = await domToCanvas(el, {
      scale: 2, width: lebarPx, height: tinggiPx, backgroundColor: '#ffffff',
      style: { transform: 'none', zoom: '1', margin: '0', boxShadow: 'none', width: lebarPx + 'px' },
    })
    const potong = Math.round(h * MM * 2); const jumlahPotong = Math.max(1, Math.round(kanvas.height / potong))
    for (let j = 0; j < jumlahPotong; j++) {
      let sumber = kanvas
      if (jumlahPotong > 1) {
        sumber = document.createElement('canvas'); sumber.width = kanvas.width; sumber.height = potong
        const c = sumber.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, sumber.width, potong)
        c.drawImage(kanvas, 0, j * potong, kanvas.width, potong, 0, 0, kanvas.width, potong)
      }
      const arah = mendatar ? 'landscape' : 'portrait'
      if (!pdf) pdf = new jsPDF({ orientation: arah, unit: 'mm', format: [w, h], compress: true })
      else pdf.addPage([w, h], arah)
      pdf.addImage(sumber.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, w, h, undefined, 'FAST')
    }
  }
  } finally { tanam.pulih() }
  pdf.setProperties({ title: String(judul || ''), creator: 'SIMKA PRO' })
  pdf.save(namaBerkasPdf(judul))
  return { gambarGagal: tanam.gagal }
}

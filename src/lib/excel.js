// SIMKA PRO | src/lib/excel.js | v1.1 | 14.38.18: perapian (fungsi tak terpakai dihapus) | 17/12/2026
// Impor/ekspor Excel dengan SheetJS
import * as XLSX from 'xlsx';
import { formatPendek as tglPendek } from './tanggal';


/** Ekspor tabel ke .xlsx; kolom: [{judul, kunci, format?, tanggal?:true}] */
export function eksporExcel(namaBerkas, kolom, baris, judulLembar = 'Data') {
  const data = baris.map((b, i) => kolom.map((k) => {
    const v = k.format ? k.format(b[k.kunci], b, i) : b[k.kunci];
    return k.tanggal ? tglPendek(v) : (Array.isArray(v) ? v.join(', ') : v ?? '');
  }));
  const ws = XLSX.utils.aoa_to_sheet([kolom.map((k) => k.judul), ...data]);
  ws['!cols'] = kolom.map((k, i) => ({ wch: Math.min(45, Math.max(k.judul.length, ...data.slice(0, 200).map((r) => String(r[i] ?? '').length)) + 2) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, judulLembar.slice(0, 31));
  XLSX.writeFile(wb, namaBerkas);
}

-- SIMKA PRO | supabase/migrations/20261212015400_pantauan_status_kepegawaian.sql | v1.0 | 14.38.9: status kepegawaian di data Layar Pantauan | 12/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 154: Layar Pantauan — slide Komposisi Pegawai
--   _pantauan_dasar menambahkan kunci 'sk' (status kepegawaian: tetap/kontrak/honorer) pada setiap pegawai,
--   untuk slide jumlah pegawai aktif per bidang dan komposisi status kepegawaian. Aman dijalankan ulang.
-- =====================================================================
do $$
declare d text := pg_get_functiondef('public._pantauan_dasar(date)'::regprocedure);
  cari text := '''jk'', g.jenis_kelamin, ''bidang_id'', public._bidang_unit(g.org_unit_id),';
  ganti text := '''jk'', g.jenis_kelamin, ''sk'', (select x.status_kepegawaian from employees x where x.id = g.id), ''bidang_id'', public._bidang_unit(g.org_unit_id),';
begin
  if position('''sk'', (select x.status_kepegawaian' in d) = 0 then
    if position(cari in d) = 0 then raise exception 'Bagian data pegawai pada _pantauan_dasar tidak ditemukan.'; end if;
    execute replace(d, cari, ganti);
  end if;
end $$;

-- PEMERIKSAAN — hasil yang benar: 1 baris "Sesuai"
select '1. _pantauan_dasar mengirim status kepegawaian (sk)' as pemeriksaan,
       case when pg_get_functiondef('public._pantauan_dasar(date)'::regprocedure) like '%''sk'', (select x.status_kepegawaian%' then 'Sesuai' else 'Periksa' end as hasil;

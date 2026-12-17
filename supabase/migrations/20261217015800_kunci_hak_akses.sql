-- SIMKA PRO | supabase/migrations/20261217015800_kunci_hak_akses.sql | v1.0 | 14.38.18: pengerasan hak akses (view dan fungsi) | 17/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 158: Pengerasan hak akses (temuan Supabase Security Advisor)
--   1. View hanya-baca: v_santri berjalan dengan hak pemilik (melewati RLS students) dan dapat ditulis, sementara anon
--      dan authenticated memiliki hak INSERT/UPDATE/DELETE bawaan Supabase. Aplikasi hanya MEMBACA view, jadi semua hak tulis
--      pada v_santri, v_kelompok, v_pegawai, file_queue dicabut; anon juga tidak lagi dapat membaca v_pegawai/file_queue.
--   2. Fungsi SECURITY DEFINER yang dapat dijalankan tanpa masuk (anon) dicabut dari PUBLIC dan anon, kecuali portal_*, cek_*,
--      fungsi pembantu yang dipakai kebijakan RLS (is_admin, is_superadmin, saya, pimpinan_dari) dan hijriah (kalender umum).
--      Fungsi biasa (bukan pemicu) tetap diberikan kepada authenticated agar aplikasi tidak berubah.
--   Tidak ada data yang dihapus atau diubah. Aman dijalankan ulang.
-- =====================================================================
revoke insert, update, delete, truncate, references, trigger on public.v_santri, public.v_kelompok, public.v_pegawai, public.file_queue from anon, authenticated;
revoke select on public.v_pegawai, public.file_queue from anon;

do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as sig, p.prorettype::regtype::text as ret
      from pg_proc p
     where p.pronamespace = 'public'::regnamespace and p.prosecdef
       and p.proname !~ '^(portal_|cek_)'
       and p.proname not in ('is_admin', 'is_superadmin', 'saya', 'pimpinan_dari', 'hijriah')
       and has_function_privilege('anon', p.oid, 'execute')
  loop
    execute format('revoke execute on function %s from public, anon', r.sig);
    if r.ret not in ('trigger', 'event_trigger') then execute format('grant execute on function %s to authenticated', r.sig); end if;
  end loop;
end $$;

-- PEMERIKSAAN — hasil yang benar: 3 baris "Sesuai"
select '1. View tidak dapat ditulis anon/authenticated' as pemeriksaan,
       case when not exists (select 1 from information_schema.role_table_grants where table_schema = 'public'
              and table_name in ('v_santri','v_kelompok','v_pegawai','file_queue') and grantee in ('anon','authenticated')
              and privilege_type in ('INSERT','UPDATE','DELETE','TRUNCATE')) then 'Sesuai' else 'Periksa' end as hasil
union all select '2. Fungsi SECURITY DEFINER tanpa masuk hanya portal_/cek_/pembantu RLS/hijriah',
       case when not exists (select 1 from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prosecdef
              and has_function_privilege('anon', p.oid, 'execute') and p.proname !~ '^(portal_|cek_)'
              and p.proname not in ('is_admin','is_superadmin','saya','pimpinan_dari','hijriah')) then 'Sesuai' else 'Periksa' end
union all select '3. Pegawai masuk tetap dapat menjalankan fungsi aplikasi',
       case when (select bool_and(has_function_privilege('authenticated', ('public.' || n)::regproc, 'execute'))
                  from unnest(array['atur_pola_jabatan','kontrol_asrama_hari','simpan_kontrol_asrama','kehadiran_kelas_harian','sesi_santri_tanggal']) n) then 'Sesuai' else 'Periksa' end;

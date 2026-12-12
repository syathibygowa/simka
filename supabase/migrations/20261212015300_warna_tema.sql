-- SIMKA PRO | supabase/migrations/20261212015300_warna_tema.sql | v1.0 | 14.38.3: warna tema pilihan tiap pegawai | 12/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 153: Warna tema per pengguna
--   1. employees.warna_tema ('merah' | 'hijau' | 'biru'; kosong = ikuti tema bawaan lembaga di identitas.tema_bawaan).
--   2. v_pegawai menampilkan warna_tema (kolom ditambahkan di akhir, view lain tidak bergantung pada v_pegawai).
--   3. Pegawai biasa boleh mengubah warna_tema miliknya sendiri (seperti kolom tema).
--   Aman dijalankan ulang.
-- =====================================================================

alter table public.employees add column if not exists warna_tema text;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'employees_warna_tema_check') then
    alter table public.employees add constraint employees_warna_tema_check check (warna_tema is null or warna_tema in ('merah', 'hijau', 'biru'));
  end if;
end $$;

create or replace view public.v_pegawai with (security_invoker = true) as
 select e.id, e.user_id, e.username, e.email, e.nama_lengkap, e.niy, e.tempat_lahir, e.tanggal_lahir, e.jenis_kelamin, e.tmt_tugas,
    e.status_kepegawaian, e.kategori_honorer, e.pendidikan_terakhir, e.status_keluarga, e.no_hp, e.foto_id, e.org_unit_id,
    e.level_muhaffizh, e.status_keaktifan, e.status_akun, e.peran, e.wajib_ganti_sandi, e.catatan_verifikasi, e.diverifikasi_oleh,
    e.diverifikasi_pada, e.tema, e.created_at, e.updated_at,
    case when e.tempat_lahir is not null and e.tanggal_lahir is not null then (e.tempat_lahir || ', ') || tanggal_indo(e.tanggal_lahir) else null end as ttl,
    masa_kerja(e.tmt_tugas) as masa_kerja,
    u.nama as nama_unit,
    sp.nama as jabatan_struktural,
    es.structural_position_id,
    es.org_unit_id as unit_struktural_id,
    coalesce((select array_agg(fp.nama order by fp.urutan) from employee_functions ef join functional_positions fp on fp.id = ef.functional_position_id where ef.employee_id = e.id), '{}'::text[]) as jabatan_fungsional,
    coalesce((select array_agg(ef.functional_position_id) from employee_functions ef where ef.employee_id = e.id), '{}'::uuid[]) as fungsional_ids,
    e.warna_tema
   from employees e
     left join org_units u on u.id = e.org_unit_id
     left join employee_structurals es on es.employee_id = e.id
     left join structural_positions sp on sp.id = es.structural_position_id;

do $$
declare d text := pg_get_functiondef('public.tg_employees_jaga()'::regprocedure);
begin
  if d not like '%''warna_tema''%' then
    d := replace(d, 'array[''foto_id'',''tema'',''updated_at'']', 'array[''foto_id'',''tema'',''warna_tema'',''updated_at'']');
    if d not like '%''warna_tema''%' then raise exception 'Daftar kolom pegawai pada tg_employees_jaga tidak ditemukan.'; end if;
    execute d;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- PEMERIKSAAN — hasil yang benar: 3 baris, semuanya "Sesuai"
-- ---------------------------------------------------------------------
select '1. Kolom employees.warna_tema ada' as pemeriksaan,
       case when exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'employees' and column_name = 'warna_tema') then 'Sesuai' else 'Periksa' end as hasil
union all
select '2. v_pegawai menampilkan warna_tema (security_invoker tetap)',
       case when exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'v_pegawai' and column_name = 'warna_tema')
             and (select reloptions from pg_class where oid = 'public.v_pegawai'::regclass) @> array['security_invoker=true'] then 'Sesuai' else 'Periksa' end
union all
select '3. Pegawai boleh mengubah warna_tema miliknya',
       case when pg_get_functiondef('public.tg_employees_jaga()'::regprocedure) like '%''warna_tema''%' then 'Sesuai' else 'Periksa' end;

-- SIMKA PRO | supabase/migrations/20261216015700_tanda_air_rapor.sql | v1.0 | 14.38.14: tanda air logo pada rapor | 16/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 157: Tanda air logo rapor (per jenis rapor: SMA, Wustha, Tahfizh)
--   report_settings.tanda_air          : tampilkan logo samar di tengah setiap halaman rapor (bawaan: tidak)
--   report_settings.tanda_air_logo     : rujukan logo (Setelan → Logo, "logo:<kode>"); kosong = logo pondok
--   report_settings.tanda_air_opasitas : kepekatan 0,03–0,25 (bawaan 0,07)
--   report_settings.tanda_air_ukuran   : lebar logo 60–180 mm (bawaan 120)
--   Disesuaikan: simpan_ketentuan_rapor (menyimpan), siapkan_penilaian (menyalin ke tahun ajaran baru).
--   data_rapor dan data_rapor_tahfizh memakai to_jsonb(report_settings) sehingga kolom baru ikut otomatis.
--   Tidak ada data yang dihapus atau diubah. Aman dijalankan ulang.
-- =====================================================================
alter table public.report_settings add column if not exists tanda_air boolean not null default false;
alter table public.report_settings add column if not exists tanda_air_logo text;
alter table public.report_settings add column if not exists tanda_air_opasitas numeric(4,2) not null default 0.07;
alter table public.report_settings add column if not exists tanda_air_ukuran smallint not null default 120;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'report_settings_tanda_air_cek') then
    alter table public.report_settings add constraint report_settings_tanda_air_cek
      check (tanda_air_opasitas between 0.03 and 0.25 and tanda_air_ukuran between 60 and 180);
  end if;
end $$;

do $$
declare d text; nl text := chr(13) || chr(10);
begin
  -- 1. simpan_ketentuan_rapor
  d := pg_get_functiondef('public.simpan_ketentuan_rapor(uuid,text,jsonb)'::regprocedure);
  if position('tanda_air' in d) = 0 then
    if position('    catatan            = case when p ? ''catatan''' in d) = 0 then raise exception 'Bagian simpan_ketentuan_rapor tidak ditemukan.'; end if;
    d := replace(d, '    catatan            = case when p ? ''catatan''',
      '    tanda_air          = coalesce((p->>''tanda_air'')::boolean, tanda_air),' || nl ||
      '    tanda_air_logo     = case when p ? ''tanda_air_logo'' then nullif(trim(p->>''tanda_air_logo''), '''') else tanda_air_logo end,' || nl ||
      '    tanda_air_opasitas = coalesce((p->>''tanda_air_opasitas'')::numeric, tanda_air_opasitas),' || nl ||
      '    tanda_air_ukuran   = coalesce((p->>''tanda_air_ukuran'')::smallint, tanda_air_ukuran),' || nl ||
      '    catatan            = case when p ? ''catatan''');
    d := replace(d, 'Isian ketentuan di luar batas (ambang 0–100, desimal 0–2, juz UTAS 1–30).',
                    'Isian ketentuan di luar batas (ambang 0–100, desimal 0–2, juz UTAS 1–30, tanda air 3–25 persen dan 60–180 mm).');
    execute d;
  end if;
  -- 2. siapkan_penilaian (salin ketentuan tahun lalu)
  d := pg_get_functiondef('public.siapkan_penilaian(uuid)'::regprocedure);
  if position('tanda_air' in d) = 0 then
    if position('catatan, kalimat_tinggi, kalimat_rendah)' in d) = 0 or position('catatan, kalimat_tinggi, kalimat_rendah' || nl || '      from report_settings' in d) = 0 then
      raise exception 'Bagian siapkan_penilaian tidak ditemukan (migrasi 156 harus terpasang).'; end if;
    d := replace(d, 'catatan, kalimat_tinggi, kalimat_rendah)', 'catatan, kalimat_tinggi, kalimat_rendah, tanda_air, tanda_air_logo, tanda_air_opasitas, tanda_air_ukuran)');
    d := replace(d, 'catatan, kalimat_tinggi, kalimat_rendah' || nl || '      from report_settings',
                    'catatan, kalimat_tinggi, kalimat_rendah, tanda_air, tanda_air_logo, tanda_air_opasitas, tanda_air_ukuran' || nl || '      from report_settings');
    execute d;
  end if;
end $$;

-- PEMERIKSAAN — hasil yang benar: 3 baris "Sesuai"
select '1. Kolom tanda air (4 kolom)' as pemeriksaan,
       case when (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'report_settings' and column_name like 'tanda_air%') = 4 then 'Sesuai' else 'Periksa' end as hasil
union all select '2. simpan_ketentuan_rapor menyimpan tanda air',
       case when pg_get_functiondef('public.simpan_ketentuan_rapor(uuid,text,jsonb)'::regprocedure) like '%p->>''tanda_air_ukuran''%' then 'Sesuai' else 'Periksa' end
union all select '3. siapkan_penilaian menyalin tanda air',
       case when pg_get_functiondef('public.siapkan_penilaian(uuid)'::regprocedure) like '%tanda_air_ukuran%from report_settings%' then 'Sesuai' else 'Periksa' end;

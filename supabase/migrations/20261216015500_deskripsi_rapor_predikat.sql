-- SIMKA PRO | supabase/migrations/20261216015500_deskripsi_rapor_predikat.sql | v1.0 | 14.38.11: kalimat deskripsi rapor gabungan per predikat | 16/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 155: Kalimat deskripsi rapor (gabungan) per predikat
--   report_predicates.deskripsi_rapor: kalimat bebas untuk kolom Deskripsi rapor Wustha (satu deskripsi pengetahuan + keterampilan).
--   Kosong = seperti sebelumnya (kalimat pengetahuan, kata "pengetahuan" menjadi "pengetahuan dan keterampilan").
--   Penanda {tp} di dalam kalimat diganti daftar tujuan pembelajaran mapel.
--   Fungsi yang disesuaikan: simpan_predikat_rapor (menyimpan), siapkan_penilaian (menyalin ke tahun ajaran baru),
--   lembar_nilai (pratinjau deskripsi di Isi Nilai guru). data_rapor dan pengaturan_penilaian memakai to_jsonb(p) sehingga
--   kolom baru ikut otomatis. Tidak ada data yang dihapus atau diubah. Aman dijalankan ulang.
-- =====================================================================
alter table public.report_predicates add column if not exists deskripsi_rapor text;
comment on column public.report_predicates.deskripsi_rapor is 'Kalimat deskripsi rapor gabungan (Wustha); {tp} = daftar tujuan pembelajaran. Kosong = kalimat pengetahuan + "dan keterampilan".';

do $$
declare d text; f text;
begin
  -- 1. simpan_predikat_rapor
  f := 'public.simpan_predikat_rapor(uuid,text,jsonb)'; d := pg_get_functiondef(f::regprocedure);
  if position('deskripsi_rapor' in d) = 0 then
    if position('sebutan, sebutan_arab, deskripsi, deskripsi_2, tuntas, urutan)' in d) = 0
       or position('nullif(trim(r->>''deskripsi_2''), ''''),' in d) = 0 then raise exception 'Bagian simpan_predikat_rapor tidak ditemukan.'; end if;
    d := replace(d, 'sebutan, sebutan_arab, deskripsi, deskripsi_2, tuntas, urutan)', 'sebutan, sebutan_arab, deskripsi, deskripsi_2, deskripsi_rapor, tuntas, urutan)');
    d := replace(d, 'nullif(trim(r->>''deskripsi_2''), ''''),', 'nullif(trim(r->>''deskripsi_2''), ''''), nullif(trim(r->>''deskripsi_rapor''), ''''),');
    execute d;
  end if;
  -- 2. siapkan_penilaian (salin predikat tahun lalu)
  f := 'public.siapkan_penilaian(uuid)'; d := pg_get_functiondef(f::regprocedure);
  if position('deskripsi_rapor' in d) = 0 then
    if position('select v_ta, kelompok, huruf, nilai_min, nilai_maks, sebutan, sebutan_arab, deskripsi, deskripsi_2, tuntas, urutan' in d) = 0 then raise exception 'Bagian siapkan_penilaian tidak ditemukan.'; end if;
    d := replace(d, E'deskripsi_2, tuntas, urutan)\r\n    select v_ta, kelompok, huruf, nilai_min, nilai_maks, sebutan, sebutan_arab, deskripsi, deskripsi_2, tuntas, urutan',
      E'deskripsi_2, deskripsi_rapor, tuntas, urutan)\r\n    select v_ta, kelompok, huruf, nilai_min, nilai_maks, sebutan, sebutan_arab, deskripsi, deskripsi_2, deskripsi_rapor, tuntas, urutan');
    d := replace(d, E'deskripsi_2, tuntas, urutan)\n    select v_ta, kelompok, huruf, nilai_min, nilai_maks, sebutan, sebutan_arab, deskripsi, deskripsi_2, tuntas, urutan',
      E'deskripsi_2, deskripsi_rapor, tuntas, urutan)\n    select v_ta, kelompok, huruf, nilai_min, nilai_maks, sebutan, sebutan_arab, deskripsi, deskripsi_2, deskripsi_rapor, tuntas, urutan');
    if position('deskripsi_rapor' in d) = 0 then raise exception 'Penyesuaian siapkan_penilaian gagal.'; end if;
    execute d;
  end if;
  -- 3. lembar_nilai (pratinjau deskripsi guru)
  f := 'public.lembar_nilai(uuid,smallint)'; d := pg_get_functiondef(f::regprocedure);
  if position('deskripsi_rapor' in d) = 0 then
    if position('''deskripsi_2'', p.deskripsi_2, ''tuntas'', p.tuntas)' in d) = 0 then raise exception 'Bagian lembar_nilai tidak ditemukan.'; end if;
    d := replace(d, '''deskripsi_2'', p.deskripsi_2, ''tuntas'', p.tuntas)', '''deskripsi_2'', p.deskripsi_2, ''deskripsi_rapor'', p.deskripsi_rapor, ''tuntas'', p.tuntas)');
    execute d;
  end if;
end $$;

-- PEMERIKSAAN — hasil yang benar: 4 baris "Sesuai"
select '1. Kolom report_predicates.deskripsi_rapor' as pemeriksaan,
       case when exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'report_predicates' and column_name = 'deskripsi_rapor') then 'Sesuai' else 'Periksa' end as hasil
union all select '2. simpan_predikat_rapor menyimpan deskripsi_rapor',
       case when pg_get_functiondef('public.simpan_predikat_rapor(uuid,text,jsonb)'::regprocedure) like '%r->>''deskripsi_rapor''%' then 'Sesuai' else 'Periksa' end
union all select '3. siapkan_penilaian menyalin deskripsi_rapor',
       case when pg_get_functiondef('public.siapkan_penilaian(uuid)'::regprocedure) like '%deskripsi_2, deskripsi_rapor, tuntas%' then 'Sesuai' else 'Periksa' end
union all select '4. lembar_nilai mengirim deskripsi_rapor',
       case when pg_get_functiondef('public.lembar_nilai(uuid,smallint)'::regprocedure) like '%''deskripsi_rapor'', p.deskripsi_rapor%' then 'Sesuai' else 'Periksa' end;

-- SIMKA PRO | supabase/migrations/20261216015600_kalimat_capaian_tp.sql | v1.0 | 14.38.13: kalimat capaian tertinggi dan terendah (ceklist TP) per jenis rapor | 16/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 156: Kalimat capaian TP yang dapat diatur
--   report_settings.kalimat_tinggi : kalimat untuk TP yang diceklist (capaian tertinggi). Kosong = kalimat predikat nilai santri.
--   report_settings.kalimat_rendah : kalimat untuk TP yang tidak diceklist (capaian terendah). Kosong = kalimat predikat terendah.
--   {tp} di dalam kalimat diganti daftar TP; tanpa {tp}, daftar TP disambung di akhir ("…, terutama pada …").
--   Disesuaikan: simpan_ketentuan_rapor (menyimpan), siapkan_penilaian (menyalin ke tahun ajaran baru), lembar_nilai (pratinjau guru).
--   data_rapor dan pengaturan_penilaian memakai to_jsonb(report_settings) sehingga kolom baru ikut otomatis.
--   Bagian 4 (permintaan pemilik proyek 16/12/2026): kalimat deskripsi rapor predikat Wustha tahun ajaran aktif diisi
--   tanpa kata "pengetahuan" (hanya baris yang masih kosong). Aman dijalankan ulang.
-- =====================================================================
alter table public.report_settings add column if not exists kalimat_tinggi text;
alter table public.report_settings add column if not exists kalimat_rendah text;
comment on column public.report_settings.kalimat_tinggi is 'Kalimat capaian tertinggi (TP diceklist); {tp} = daftar TP. Kosong = kalimat predikat nilai.';
comment on column public.report_settings.kalimat_rendah is 'Kalimat capaian terendah (TP tidak diceklist); {tp} = daftar TP. Kosong = kalimat predikat terendah.';

do $$
declare d text;
begin
  -- 1. simpan_ketentuan_rapor
  d := pg_get_functiondef('public.simpan_ketentuan_rapor(uuid,text,jsonb)'::regprocedure);
  if position('kalimat_rendah' in d) = 0 then
    if position('    catatan            = case when p ? ''catatan''' in d) = 0 then raise exception 'Bagian simpan_ketentuan_rapor tidak ditemukan.'; end if;
    d := replace(d, '    catatan            = case when p ? ''catatan''',
      '    kalimat_tinggi     = case when p ? ''kalimat_tinggi'' then nullif(trim(p->>''kalimat_tinggi''), '''') else kalimat_tinggi end,' || chr(13) || chr(10) ||
      '    kalimat_rendah     = case when p ? ''kalimat_rendah'' then nullif(trim(p->>''kalimat_rendah''), '''') else kalimat_rendah end,' || chr(13) || chr(10) ||
      '    catatan            = case when p ? ''catatan''');
    execute d;
  end if;
  -- 2. siapkan_penilaian (salin ketentuan tahun lalu)
  d := pg_get_functiondef('public.siapkan_penilaian(uuid)'::regprocedure);
  if position('kalimat_rendah' in d) = 0 then
    if position('utas_juz_wustha, catatan)' in d) = 0 or position('utas_juz_wustha, catatan' || chr(13) || chr(10) || '      from report_settings' in d) = 0 then
      raise exception 'Bagian siapkan_penilaian tidak ditemukan.'; end if;
    d := replace(d, 'utas_juz_wustha, catatan)', 'utas_juz_wustha, catatan, kalimat_tinggi, kalimat_rendah)');
    d := replace(d, 'utas_juz_wustha, catatan' || chr(13) || chr(10) || '      from report_settings',
                    'utas_juz_wustha, catatan, kalimat_tinggi, kalimat_rendah' || chr(13) || chr(10) || '      from report_settings');
    execute d;
  end if;
  -- 3. lembar_nilai (pratinjau deskripsi di Isi Nilai guru)
  d := pg_get_functiondef('public.lembar_nilai(uuid,smallint)'::regprocedure);
  if position('kalimat_rendah' in d) = 0 then
    if position('''pakai_tp'', pakai_tp, ''sikap_di_rapor'', sikap_di_rapor)' in d) = 0 then raise exception 'Bagian lembar_nilai tidak ditemukan.'; end if;
    d := replace(d, '''pakai_tp'', pakai_tp, ''sikap_di_rapor'', sikap_di_rapor)',
      '''pakai_tp'', pakai_tp, ''sikap_di_rapor'', sikap_di_rapor, ''kalimat_tinggi'', kalimat_tinggi, ''kalimat_rendah'', kalimat_rendah)');
    execute d;
  end if;
end $$;

-- 4. Kalimat deskripsi rapor Wustha tanpa "pengetahuan" (tahun ajaran aktif, baris yang masih kosong)
update public.report_predicates p
   set deskripsi_rapor = btrim(regexp_replace(p.deskripsi, '\s+pengetahuan\M', '', 'gi'))
 where p.kelompok = 'wustha' and p.deskripsi_rapor is null and p.deskripsi ~* 'pengetahuan'
   and p.academic_year_id in (select id from public.academic_years where aktif);

-- PEMERIKSAAN — hasil yang benar: 5 baris "Sesuai"
select '1. Kolom kalimat_tinggi dan kalimat_rendah' as pemeriksaan,
       case when (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'report_settings' and column_name in ('kalimat_tinggi','kalimat_rendah')) = 2 then 'Sesuai' else 'Periksa' end as hasil
union all select '2. simpan_ketentuan_rapor menyimpan kalimat capaian',
       case when pg_get_functiondef('public.simpan_ketentuan_rapor(uuid,text,jsonb)'::regprocedure) like '%p->>''kalimat_rendah''%' then 'Sesuai' else 'Periksa' end
union all select '3. siapkan_penilaian menyalin kalimat capaian',
       case when pg_get_functiondef('public.siapkan_penilaian(uuid)'::regprocedure) like '%catatan, kalimat_tinggi, kalimat_rendah%from report_settings%' then 'Sesuai' else 'Periksa' end
union all select '4. lembar_nilai mengirim kalimat capaian',
       case when pg_get_functiondef('public.lembar_nilai(uuid,smallint)'::regprocedure) like '%''kalimat_rendah'', kalimat_rendah%' then 'Sesuai' else 'Periksa' end
union all select '5. Predikat Wustha aktif berkalimat deskripsi rapor tanpa "pengetahuan"',
       case when not exists (select 1 from report_predicates p join academic_years a on a.id = p.academic_year_id and a.aktif
                             where p.kelompok = 'wustha' and (p.deskripsi_rapor is null or p.deskripsi_rapor ~* 'pengetahuan')) then 'Sesuai' else 'Periksa' end;

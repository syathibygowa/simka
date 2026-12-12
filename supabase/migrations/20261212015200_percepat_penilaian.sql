-- SIMKA PRO | supabase/migrations/20261212015200_percepat_penilaian.sql | v1.0 | 14.38.1: percepat daftar nilai Guru Mapel, nilai per mapel, dan bahan rapor wali kelas | 12/12/2026
-- =====================================================================
-- SIMKA PRO · Migrasi 152: Percepatan penilaian
--   Temuan 11/12/2026: Guru Mapel → Nilai menampilkan "Data nilai gagal dimuat: Server sedang ramai…".
--   Penyebab: kelas_nilai butuh 10–13 detik untuk 237 penugasan (batas Supabase 8 detik), karena nilai setiap
--   penugasan dihitung ulang lewat nilai_mapel_ajar hanya untuk menghitung jumlah nilai terisi.
--   1. kelas_nilai: jumlah nilai dan sikap terisi dihitung sekali dari grade_finals (mode akumulasi tetap dari
--      nilai_akumulasi). Hasil identik; ±11 detik → ±0,4 detik.
--   2. nilai_mapel_ajar: diubah dari SQL ke PL/pgSQL (rencana kueri tersimpan per sesi). Hasil identik; ±4× lebih cepat.
--      Ikut mempercepat rekap_penilaian, ringkas_penilaian_saya (Beranda), bahan_rapor_kelas, dan lembar nilai.
--   3. bahan_rapor_kelas: kehadiran kelas dan nilai per mapel dihitung sekali per kelas (sebelumnya diulang untuk
--      setiap santri). Hasil identik; 19 kelas ±54,6 detik → ±2 detik.
--   Aman dijalankan ulang. Tanda tangan fungsi dan hak eksekusi tidak berubah.
-- =====================================================================

-- 1. Daftar kelas–mapel untuk tab Nilai ------------------------------------
create or replace function public.kelas_nilai(p_semester smallint default null, p_ta uuid default null)
 returns jsonb language plpgsql stable security definer set search_path = public as $function$
declare v_ta uuid := coalesce(p_ta, (select id from academic_years where aktif)); v_smt smallint; v_saya uuid := public.saya();
begin
  if v_saya is null then raise exception 'Akun Anda belum aktif.'; end if;
  v_smt := coalesce(p_semester, (select semester from academic_years where id = v_ta), 1);
  return jsonb_build_object('semester', v_smt, 'ta', v_ta, 'daftar', coalesce((
    with tg as materialized (
      select t.id, t.academic_year_id, t.employee_id, g.id gid, g.nama kelas, g.jenjang, g.tingkat, s.id sid, s.nama mapel, s.kode, e.nama_lengkap guru, e.niy,
             public._mode_tugas(t.id) mode
        from teaching_assignments t join student_groups g on g.id = t.group_id join subjects s on s.id = t.subject_id
        join employees e on e.id = t.employee_id
       where t.academic_year_id = v_ta and public.boleh_lihat_nilai(t.id)),
    ang as materialized (
      select gm.group_id, gm.student_id from group_members gm join students st on st.id = gm.student_id
       where gm.selesai is null and st.status = 'aktif' and gm.group_id in (select gid from tg)),
    fin as materialized (
      select f.assignment_id, count(*) filter (where f.nilai is not null) n_nilai, count(*) filter (where f.sikap is not null) n_sikap
        from grade_finals f join tg on tg.id = f.assignment_id join ang a on a.group_id = tg.gid and a.student_id = f.student_id
       where f.semester = v_smt group by f.assignment_id)
    select jsonb_agg(jsonb_build_object('assignment_id', tg.id, 'group_id', tg.gid, 'kelas', tg.kelas, 'jenjang', tg.jenjang, 'tingkat', tg.tingkat,
        'subject_id', tg.sid, 'mapel', tg.mapel, 'kode_mapel', tg.kode, 'employee_id', tg.employee_id, 'guru', tg.guru, 'niy', tg.niy,
        'milik_saya', tg.employee_id = v_saya, 'mode', tg.mode,
        'mapel_rapor', coalesce((select jsonb_agg(m.nama) from public._mapel_rapor_tugas(tg.id) m), '[]'::jsonb),
        'status', coalesce((select p.status from grade_periods p where p.academic_year_id = tg.academic_year_id and p.jenis = tg.jenjang and p.semester = v_smt), 'disiapkan'),
        'santri', (select count(*) from ang a where a.group_id = tg.gid),
        'kolom', (select count(*) from grade_columns c where c.assignment_id = tg.id and c.semester = v_smt),
        'terisi', case when tg.mode = 'akumulasi'
                    then (select count(*) from public.nilai_akumulasi(tg.id, v_smt) k where k.aspek = 'pengetahuan' and k.nilai is not null
                            and k.student_id in (select a.student_id from ang a where a.group_id = tg.gid))
                    else coalesce((select fin.n_nilai from fin where fin.assignment_id = tg.id), 0) end,
        'sikap', coalesce((select fin.n_sikap from fin where fin.assignment_id = tg.id), 0))
      order by tg.employee_id = v_saya desc, tg.tingkat, tg.kelas, tg.mapel)
    from tg), '[]'::jsonb));
end $function$;

-- 2. Nilai per santri untuk satu penugasan (PL/pgSQL) ------------------------
create or replace function public.nilai_mapel_ajar(p_assignment uuid, p_semester smallint)
 returns table(student_id uuid, nilai numeric, keterampilan numeric, sikap text, deskripsi text, deskripsi_2 text, saran numeric, saran_keterampilan numeric)
 language plpgsql stable security definer set search_path = public as $function$
#variable_conflict use_column
declare v_mode text := public._mode_tugas(p_assignment);
begin
  return query
  with ak as materialized (select a.student_id, a.aspek, a.nilai from public.nilai_akumulasi(p_assignment, p_semester) a),
  sis as (select f.student_id from grade_finals f where f.assignment_id = p_assignment and f.semester = p_semester
          union select a.student_id from ak a)
  select s.student_id,
         case when v_mode = 'akumulasi' then (select a.nilai from ak a where a.student_id = s.student_id and a.aspek = 'pengetahuan') else f.nilai end,
         f.keterampilan, f.sikap, f.deskripsi, f.deskripsi_2,
         (select a.nilai from ak a where a.student_id = s.student_id and a.aspek = 'pengetahuan'),
         (select a.nilai from ak a where a.student_id = s.student_id and a.aspek = 'keterampilan')
    from sis s
    left join grade_finals f on f.assignment_id = p_assignment and f.semester = p_semester and f.student_id = s.student_id;
end $function$;

-- 3. Bahan rapor satu kelas ---------------------------------------------------
create or replace function public.bahan_rapor_kelas(p_group uuid, p_semester smallint)
 returns jsonb language plpgsql stable security definer set search_path = public as $function$
declare g student_groups; r record;
begin
  select * into g from student_groups where id = p_group;
  if g.id is null or g.jenis <> 'kelas' then raise exception 'Kelas tidak ditemukan.'; end if;
  if not public._boleh_lihat_kelompok_rapor(p_group) then raise exception 'Anda tidak berwenang melihat rapor kelas ini.' using errcode = '42501'; end if;
  select * into r from public.rentang_semester(g.academic_year_id, p_semester);
  return jsonb_build_object(
    'kelas', jsonb_build_object('group_id', g.id, 'nama', g.nama, 'jenjang', g.jenjang, 'tingkat', g.tingkat), 'semester', p_semester,
    'boleh', public._boleh_isi_rapor(p_group, p_semester, g.jenjang),
    'kokurikuler', (select jsonb_build_object('aktif', s.pakai_kokurikuler, 'dimensi', s.dimensi,
                      'tema', (select tema_kokurikuler from grade_periods p where p.academic_year_id = g.academic_year_id and p.jenis = g.jenjang and p.semester = p_semester))
                    from report_settings s where s.academic_year_id = g.academic_year_id and s.jenis = g.jenjang),
    'santri', coalesce((
      with hdr as materialized (select k.student_id, k.sesi, k.hadir, k.sakit, k.izin, k.absen from public.kehadiran_kelompok(p_group, r.mulai, r.selesai) k),
      tg as materialized (select t.id, sb.nama, coalesce((select m.kkm from public._mapel_rapor_tugas(t.id) m limit 1), 75) kkm
                            from teaching_assignments t join subjects sb on sb.id = t.subject_id where t.group_id = p_group),
      nl as materialized (select tg.id, tg.nama, tg.kkm, n.student_id, n.nilai from tg cross join lateral public.nilai_mapel_ajar(tg.id, p_semester) n where n.nilai is not null)
      select jsonb_agg(jsonb_build_object('id', s.id, 'nis', s.nis, 'nama', s.nama_lengkap, 'panggilan', s.nama_panggilan, 'jenis_kelamin', s.jenis_kelamin,
        'kehadiran', (select jsonb_build_object('sesi', k.sesi, 'hadir', k.hadir, 'sakit', k.sakit, 'izin', k.izin, 'absen', k.absen) from hdr k where k.student_id = s.id),
        'mapel', coalesce((select jsonb_agg(jsonb_build_object('mapel', n.nama, 'nilai', n.nilai, 'kkm', n.kkm)) from nl n where n.student_id = s.id), '[]'::jsonb),
        'sikap', coalesce((select jsonb_agg(f.sikap) from grade_finals f join teaching_assignments t on t.id = f.assignment_id
                  where t.group_id = p_group and f.semester = p_semester and f.student_id = s.id and f.sikap is not null), '[]'::jsonb),
        'tambah_juz', (select count(*) from juz_achievements j where j.student_id = s.id and j.sumber <> 'awal' and j.tanggal between r.mulai and r.selesai),
        'total_juz', (select count(*) from juz_achievements j where j.student_id = s.id),
        'utas', (select jsonb_build_object('nilai', u.nilai_akhir, 'huruf', u.huruf, 'tuntas', u.tuntas) from utas_results u
                  where u.student_id = s.id and u.academic_year_id = g.academic_year_id and u.semester = p_semester and u.nilai_akhir is not null),
        'pd', coalesce((select jsonb_agg(jsonb_build_object('kegiatan', eg.nama, 'nilai', x.nilai)) from report_extracurricular x join student_groups eg on eg.id = x.group_id
                  where x.student_id = s.id and x.academic_year_id = g.academic_year_id and x.semester = p_semester and x.nilai is not null), '[]'::jsonb),
        'kokurikuler', (select jsonb_build_object('dimensi', c.dimensi, 'deskripsi', c.deskripsi) from report_cocurricular c
                  where c.student_id = s.id and c.academic_year_id = g.academic_year_id and c.semester = p_semester),
        'catatan', (select n.teks from report_notes n where n.student_id = s.id and n.academic_year_id = g.academic_year_id and n.semester = p_semester and n.jenis = 'wali'))
        order by s.nama_lengkap)
      from (select m.student_id from group_members m where m.group_id = p_group group by m.student_id having bool_or(m.selesai is null)) mm
      join students s on s.id = mm.student_id and s.status = 'aktif'), '[]'::jsonb));
end $function$;

-- ---------------------------------------------------------------------
-- PEMERIKSAAN — hasil yang benar: 3 baris, semuanya "Sesuai"
-- ---------------------------------------------------------------------
select '1. kelas_nilai menghitung terisi dari grade_finals' as pemeriksaan,
       case when pg_get_functiondef('public.kelas_nilai(smallint,uuid)'::regprocedure) like '%fin as materialized%' then 'Sesuai' else 'Periksa' end as hasil
union all
select '2. nilai_mapel_ajar memakai PL/pgSQL dan tetap security definer',
       case when exists (select 1 from pg_proc p join pg_language l on l.oid = p.prolang
                          where p.oid = 'public.nilai_mapel_ajar(uuid,smallint)'::regprocedure and l.lanname = 'plpgsql' and p.prosecdef) then 'Sesuai' else 'Periksa' end
union all
select '3. bahan_rapor_kelas menghitung kehadiran sekali per kelas',
       case when pg_get_functiondef('public.bahan_rapor_kelas(uuid,smallint)'::regprocedure) like '%hdr as materialized%' then 'Sesuai' else 'Periksa' end;

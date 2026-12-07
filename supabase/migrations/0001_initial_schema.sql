-- ============================================================================
-- Migration: 0001_initial_schema.sql
-- Sistem Pengajuan Bantuan Online & Rekapitulasi Mustahik — BAZNAS Prov. Sumut
-- ============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2. Enum Types
DO $$ BEGIN
  CREATE TYPE public.applicant_category AS ENUM ('PERORANGAN', 'LEMBAGA');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.checklist_scope AS ENUM ('ALL', 'PERORANGAN', 'LEMBAGA');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.application_status AS ENUM (
    'MENUNGGU_BERKAS_FISIK',
    'BERKAS_LENGKAP',
    'SURVEI_LAPANGAN',
    'DISETUJUI',
    'DITOLAK',
    'DICAIRKAN'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.staff_role AS ENUM ('VERIFIKATOR', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Tables
CREATE TABLE IF NOT EXISTS public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  pillar_slug text NOT NULL UNIQUE,
  description text NOT NULL,
  sub_programs jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.checklist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  applicant_type public.checklist_scope NOT NULL DEFAULT 'ALL',
  is_mandatory boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ticket_counters (
  year int PRIMARY KEY,
  last_seq int NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.staff_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  role public.staff_role NOT NULL DEFAULT 'VERIFIKATOR',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_code text NOT NULL UNIQUE,
  program_id uuid NOT NULL REFERENCES public.programs(id) ON DELETE RESTRICT,
  sub_program text NOT NULL,
  applicant_type public.applicant_category NOT NULL,
  full_name text NOT NULL,
  nik char(16) NOT NULL,
  whatsapp_number text NOT NULL,
  regency_city text NOT NULL,
  district text NOT NULL,
  village text NOT NULL,
  address_detail text NOT NULL,
  institution_name text,
  institution_type text,
  applicant_position text,
  institution_permit_no text,
  requested_amount bigint NOT NULL,
  approved_amount bigint,
  need_description text NOT NULL,
  status public.application_status NOT NULL DEFAULT 'MENUNGGU_BERKAS_FISIK',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT chk_nik_16_digits CHECK (nik ~ '^[0-9]{16}$'),
  CONSTRAINT chk_requested_amount_positive CHECK (requested_amount > 0),
  CONSTRAINT chk_approved_amount_non_negative CHECK (approved_amount IS NULL OR approved_amount >= 0),
  CONSTRAINT chk_institution_fields CHECK (
    applicant_type = 'PERORANGAN'
    OR (institution_name IS NOT NULL AND char_length(trim(institution_name)) >= 3)
  )
);

CREATE TABLE IF NOT EXISTS public.application_checklist_statuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  checklist_item_id uuid REFERENCES public.checklist_items(id) ON DELETE SET NULL,
  item_title_snapshot text NOT NULL,
  is_mandatory_snapshot boolean NOT NULL DEFAULT true,
  is_checked boolean NOT NULL DEFAULT false,
  checked_by uuid REFERENCES public.staff_profiles(id) ON DELETE SET NULL,
  checked_at timestamptz
);

CREATE TABLE IF NOT EXISTS public.application_status_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  from_status public.application_status,
  to_status public.application_status NOT NULL,
  internal_note text,
  public_note text,
  changed_by uuid REFERENCES public.staff_profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.rate_limits (
  key text PRIMARY KEY,
  count int NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);

-- 4. Indexes
CREATE UNIQUE INDEX IF NOT EXISTS idx_applications_ticket_code ON public.applications(ticket_code);
CREATE INDEX IF NOT EXISTS idx_applications_nik ON public.applications(nik);
CREATE INDEX IF NOT EXISTS idx_applications_filter ON public.applications(status, program_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_regency ON public.applications(regency_city);
CREATE INDEX IF NOT EXISTS idx_checklist_items_program ON public.checklist_items(program_id, is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_app_checklist_app_id ON public.application_checklist_statuses(application_id);
CREATE INDEX IF NOT EXISTS idx_app_logs_app_id ON public.application_status_logs(application_id, created_at ASC);

-- 5. Triggers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_programs_updated_at ON public.programs;
CREATE TRIGGER trg_programs_updated_at
  BEFORE UPDATE ON public.programs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_applications_updated_at ON public.applications;
CREATE TRIGGER trg_applications_updated_at
  BEFORE UPDATE ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Protect immutable snapshot columns on application_checklist_statuses
CREATE OR REPLACE FUNCTION public.guard_checklist_status_update()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.application_id := OLD.application_id;
  NEW.checklist_item_id := OLD.checklist_item_id;
  NEW.item_title_snapshot := OLD.item_title_snapshot;
  NEW.is_mandatory_snapshot := OLD.is_mandatory_snapshot;

  IF NEW.is_checked IS DISTINCT FROM OLD.is_checked THEN
    IF NEW.is_checked THEN
      NEW.checked_by := auth.uid();
      NEW.checked_at := now();
    ELSE
      NEW.checked_by := NULL;
      NEW.checked_at := NULL;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_checklist_status_update ON public.application_checklist_statuses;
CREATE TRIGGER trg_guard_checklist_status_update
  BEFORE UPDATE ON public.application_checklist_statuses
  FOR EACH ROW EXECUTE FUNCTION public.guard_checklist_status_update();

-- 6. RLS Helper Functions
CREATE OR REPLACE FUNCTION public.is_active_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.staff_profiles
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.get_staff_role()
RETURNS public.staff_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.staff_profiles
  WHERE id = auth.uid()
    AND is_active = true
  LIMIT 1;
$$;

-- 7. Enable Row Level Security
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_counters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_checklist_statuses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.application_status_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

-- 8. RLS Policies

-- programs
DROP POLICY IF EXISTS "programs_select_public" ON public.programs;
CREATE POLICY "programs_select_public" ON public.programs
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "programs_select_staff" ON public.programs;
CREATE POLICY "programs_select_staff" ON public.programs
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "programs_admin_insert" ON public.programs;
CREATE POLICY "programs_admin_insert" ON public.programs
  FOR INSERT TO authenticated
  WITH CHECK (public.get_staff_role() = 'ADMIN');

DROP POLICY IF EXISTS "programs_admin_update" ON public.programs;
CREATE POLICY "programs_admin_update" ON public.programs
  FOR UPDATE TO authenticated
  USING (public.get_staff_role() = 'ADMIN')
  WITH CHECK (public.get_staff_role() = 'ADMIN');

DROP POLICY IF EXISTS "programs_admin_delete" ON public.programs;
CREATE POLICY "programs_admin_delete" ON public.programs
  FOR DELETE TO authenticated
  USING (public.get_staff_role() = 'ADMIN');

-- checklist_items
DROP POLICY IF EXISTS "checklist_items_select_public" ON public.checklist_items;
CREATE POLICY "checklist_items_select_public" ON public.checklist_items
  FOR SELECT TO anon
  USING (is_active = true);

DROP POLICY IF EXISTS "checklist_items_select_staff" ON public.checklist_items;
CREATE POLICY "checklist_items_select_staff" ON public.checklist_items
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "checklist_items_admin_insert" ON public.checklist_items;
CREATE POLICY "checklist_items_admin_insert" ON public.checklist_items
  FOR INSERT TO authenticated
  WITH CHECK (public.get_staff_role() = 'ADMIN');

DROP POLICY IF EXISTS "checklist_items_admin_update" ON public.checklist_items;
CREATE POLICY "checklist_items_admin_update" ON public.checklist_items
  FOR UPDATE TO authenticated
  USING (public.get_staff_role() = 'ADMIN')
  WITH CHECK (public.get_staff_role() = 'ADMIN');

DROP POLICY IF EXISTS "checklist_items_admin_delete" ON public.checklist_items;
CREATE POLICY "checklist_items_admin_delete" ON public.checklist_items
  FOR DELETE TO authenticated
  USING (public.get_staff_role() = 'ADMIN');

-- applications (ZERO anon access; staff SELECT only, mutations via RPC)
DROP POLICY IF EXISTS "applications_select_staff" ON public.applications;
CREATE POLICY "applications_select_staff" ON public.applications
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

-- application_checklist_statuses (staff SELECT + UPDATE)
DROP POLICY IF EXISTS "app_checklist_select_staff" ON public.application_checklist_statuses;
CREATE POLICY "app_checklist_select_staff" ON public.application_checklist_statuses
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

DROP POLICY IF EXISTS "app_checklist_update_staff" ON public.application_checklist_statuses;
CREATE POLICY "app_checklist_update_staff" ON public.application_checklist_statuses
  FOR UPDATE TO authenticated
  USING (public.is_active_staff())
  WITH CHECK (public.is_active_staff());

-- application_status_logs (strictly append-only via RPC; staff SELECT only)
DROP POLICY IF EXISTS "app_logs_select_staff" ON public.application_status_logs;
CREATE POLICY "app_logs_select_staff" ON public.application_status_logs
  FOR SELECT TO authenticated
  USING (public.is_active_staff());

-- staff_profiles
DROP POLICY IF EXISTS "staff_profiles_select_self_or_admin" ON public.staff_profiles;
CREATE POLICY "staff_profiles_select_self_or_admin" ON public.staff_profiles
  FOR SELECT TO authenticated
  USING (
    (id = auth.uid() AND is_active = true)
    OR public.get_staff_role() = 'ADMIN'
  );

DROP POLICY IF EXISTS "staff_profiles_admin_insert" ON public.staff_profiles;
CREATE POLICY "staff_profiles_admin_insert" ON public.staff_profiles
  FOR INSERT TO authenticated
  WITH CHECK (public.get_staff_role() = 'ADMIN');

DROP POLICY IF EXISTS "staff_profiles_admin_update" ON public.staff_profiles;
CREATE POLICY "staff_profiles_admin_update" ON public.staff_profiles
  FOR UPDATE TO authenticated
  USING (public.get_staff_role() = 'ADMIN')
  WITH CHECK (public.get_staff_role() = 'ADMIN');

-- 9. Core SECURITY DEFINER RPCs

-- 9.1 Atomic Application Submission
CREATE OR REPLACE FUNCTION public.create_application(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_program_id uuid := (payload->>'program_id')::uuid;
  v_sub_program text := trim(payload->>'sub_program');
  v_applicant_type public.applicant_category := (payload->>'applicant_type')::public.applicant_category;
  v_program_exists boolean;
  v_year int;
  v_seq int;
  v_ticket_code text;
  v_app_id uuid;
  v_created_at timestamptz;
BEGIN
  -- Verify program is active and sub_program is valid
  SELECT EXISTS (
    SELECT 1
    FROM public.programs p
    WHERE p.id = v_program_id
      AND p.is_active = true
      AND p.sub_programs ? v_sub_program
  ) INTO v_program_exists;

  IF NOT v_program_exists THEN
    RAISE EXCEPTION 'Program atau sub-program tidak valid atau tidak aktif';
  END IF;

  -- Atomic ticket sequence for Asia/Jakarta year
  v_year := EXTRACT(YEAR FROM (now() AT TIME ZONE 'Asia/Jakarta'))::int;

  INSERT INTO public.ticket_counters (year, last_seq)
  VALUES (v_year, 1)
  ON CONFLICT (year) DO UPDATE
    SET last_seq = public.ticket_counters.last_seq + 1
  RETURNING last_seq INTO v_seq;

  v_ticket_code := format('BZN-%s-%s', v_year, lpad(v_seq::text, 4, '0'));

  -- Insert application
  INSERT INTO public.applications (
    ticket_code,
    program_id,
    sub_program,
    applicant_type,
    full_name,
    nik,
    whatsapp_number,
    regency_city,
    district,
    village,
    address_detail,
    institution_name,
    institution_type,
    applicant_position,
    institution_permit_no,
    requested_amount,
    need_description,
    status
  )
  VALUES (
    v_ticket_code,
    v_program_id,
    v_sub_program,
    v_applicant_type,
    trim(payload->>'full_name'),
    trim(payload->>'nik'),
    trim(payload->>'whatsapp_number'),
    trim(payload->>'regency_city'),
    trim(payload->>'district'),
    trim(payload->>'village'),
    trim(payload->>'address_detail'),
    NULLIF(trim(payload->>'institution_name'), ''),
    NULLIF(trim(payload->>'institution_type'), ''),
    NULLIF(trim(payload->>'applicant_position'), ''),
    NULLIF(trim(payload->>'institution_permit_no'), ''),
    (payload->>'requested_amount')::bigint,
    trim(payload->>'need_description'),
    'MENUNGGU_BERKAS_FISIK'
  )
  RETURNING id, created_at INTO v_app_id, v_created_at;

  -- Snapshot active checklist items
  INSERT INTO public.application_checklist_statuses (
    application_id,
    checklist_item_id,
    item_title_snapshot,
    is_mandatory_snapshot,
    is_checked
  )
  SELECT
    v_app_id,
    ci.id,
    ci.title,
    ci.is_mandatory,
    false
  FROM public.checklist_items ci
  WHERE ci.program_id = v_program_id
    AND ci.is_active = true
    AND ci.applicant_type IN ('ALL', v_applicant_type::text::public.checklist_scope)
  ORDER BY ci.sort_order ASC, ci.created_at ASC;

  -- Insert initial status log
  INSERT INTO public.application_status_logs (
    application_id,
    from_status,
    to_status,
    public_note
  )
  VALUES (
    v_app_id,
    NULL,
    'MENUNGGU_BERKAS_FISIK',
    'Pengajuan online berhasil diterima. Silakan bawa kartu bukti dan berkas fisik ke kantor BAZNAS Provinsi Sumatera Utara.'
  );

  RETURN jsonb_build_object(
    'id', v_app_id,
    'ticket_code', v_ticket_code,
    'created_at', v_created_at
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_application(jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_application(jsonb) TO service_role;

-- 9.2 Public Privacy-Gated Tracking
CREATE OR REPLACE FUNCTION public.track_application(p_ticket_code text, p_nik_last4 text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_app RECORD;
  v_checklist jsonb;
  v_timeline jsonb;
BEGIN
  SELECT
    a.id,
    a.ticket_code,
    a.applicant_type,
    CASE
      WHEN a.applicant_type = 'LEMBAGA' AND a.institution_name IS NOT NULL THEN a.institution_name
      ELSE a.full_name
    END AS display_name,
    p.name AS program_name,
    a.sub_program,
    a.status,
    a.created_at,
    a.updated_at
  INTO v_app
  FROM public.applications a
  JOIN public.programs p ON p.id = a.program_id
  WHERE upper(trim(a.ticket_code)) = upper(trim(p_ticket_code))
    AND right(a.nik, 4) = trim(p_nik_last4)
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT jsonb_build_object(
    'total_items', count(*),
    'checked_items', count(*) FILTER (WHERE is_checked),
    'total_mandatory', count(*) FILTER (WHERE is_mandatory_snapshot),
    'checked_mandatory', count(*) FILTER (WHERE is_mandatory_snapshot AND is_checked)
  )
  INTO v_checklist
  FROM public.application_checklist_statuses
  WHERE application_id = v_app.id;

  SELECT COALESCE(
    jsonb_agg(
      jsonb_build_object(
        'to_status', l.to_status,
        'public_note', l.public_note,
        'created_at', l.created_at
      )
      ORDER BY l.created_at ASC
    ),
    '[]'::jsonb
  )
  INTO v_timeline
  FROM public.application_status_logs l
  WHERE l.application_id = v_app.id;

  RETURN jsonb_build_object(
    'ticket_code', v_app.ticket_code,
    'applicant_type', v_app.applicant_type,
    'display_name', v_app.display_name,
    'program_name', v_app.program_name,
    'sub_program', v_app.sub_program,
    'status', v_app.status,
    'created_at', v_app.created_at,
    'updated_at', v_app.updated_at,
    'checklist_summary', v_checklist,
    'timeline', v_timeline
  );
END;
$$;

REVOKE ALL ON FUNCTION public.track_application(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.track_application(text, text) TO service_role;

-- 9.3 Staff Status Transition with State Machine, RBAC & Mandatory Checklist Guard
CREATE OR REPLACE FUNCTION public.transition_application_status(
  p_application_id uuid,
  p_to_status public.application_status,
  p_internal_note text DEFAULT NULL,
  p_public_note text DEFAULT NULL,
  p_approved_amount bigint DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_staff_id uuid := auth.uid();
  v_role public.staff_role;
  v_app RECORD;
  v_unchecked_mandatory int;
BEGIN
  SELECT role INTO v_role
  FROM public.staff_profiles
  WHERE id = v_staff_id AND is_active = true;

  IF v_role IS NULL THEN
    RAISE EXCEPTION 'Akses ditolak: akun staf tidak aktif atau tidak terdaftar';
  END IF;

  SELECT id, ticket_code, status INTO v_app
  FROM public.applications
  WHERE id = p_application_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pengajuan tidak ditemukan';
  END IF;

  IF v_app.status = p_to_status THEN
    RAISE EXCEPTION 'Status pengajuan sudah berada pada %', p_to_status;
  END IF;

  -- State Machine & RBAC validation
  IF v_app.status = 'MENUNGGU_BERKAS_FISIK' AND p_to_status = 'BERKAS_LENGKAP' THEN
    SELECT count(*) INTO v_unchecked_mandatory
    FROM public.application_checklist_statuses
    WHERE application_id = p_application_id
      AND is_mandatory_snapshot = true
      AND is_checked = false;

    IF v_unchecked_mandatory > 0 THEN
      RAISE EXCEPTION 'Masih ada % berkas wajib yang belum dicentang', v_unchecked_mandatory;
    END IF;

  ELSIF v_app.status = 'BERKAS_LENGKAP' AND p_to_status = 'SURVEI_LAPANGAN' THEN
    -- Allowed for VERIFIKATOR and ADMIN
    NULL;

  ELSIF p_to_status = 'DISETUJUI' AND v_app.status IN ('BERKAS_LENGKAP', 'SURVEI_LAPANGAN') THEN
    IF v_role <> 'ADMIN' THEN
      RAISE EXCEPTION 'Hanya ADMIN yang dapat menyetujui pengajuan';
    END IF;
    IF p_approved_amount IS NULL OR p_approved_amount <= 0 THEN
      RAISE EXCEPTION 'Nominal disetujui wajib diisi dan lebih dari 0';
    END IF;
    IF p_internal_note IS NULL OR char_length(trim(p_internal_note)) < 3 THEN
      RAISE EXCEPTION 'Catatan persetujuan internal wajib diisi';
    END IF;

  ELSIF p_to_status = 'DITOLAK' AND v_app.status IN ('MENUNGGU_BERKAS_FISIK', 'BERKAS_LENGKAP', 'SURVEI_LAPANGAN') THEN
    IF v_role <> 'ADMIN' THEN
      RAISE EXCEPTION 'Hanya ADMIN yang dapat menolak pengajuan';
    END IF;
    IF p_internal_note IS NULL OR char_length(trim(p_internal_note)) < 3
       OR p_public_note IS NULL OR char_length(trim(p_public_note)) < 3 THEN
      RAISE EXCEPTION 'Alasan penolakan (catatan internal & publik) wajib diisi';
    END IF;

  ELSIF v_app.status = 'DISETUJUI' AND p_to_status = 'DICAIRKAN' THEN
    IF v_role <> 'ADMIN' THEN
      RAISE EXCEPTION 'Hanya ADMIN yang dapat menandai pencairan dana';
    END IF;
    IF p_internal_note IS NULL OR char_length(trim(p_internal_note)) < 3 THEN
      RAISE EXCEPTION 'Catatan/referensi pencairan wajib diisi';
    END IF;

  ELSE
    RAISE EXCEPTION 'Transisi status dari % ke % tidak diizinkan', v_app.status, p_to_status;
  END IF;

  -- Perform update
  UPDATE public.applications
  SET
    status = p_to_status,
    approved_amount = CASE
      WHEN p_to_status = 'DISETUJUI' THEN p_approved_amount
      ELSE approved_amount
    END
  WHERE id = p_application_id;

  INSERT INTO public.application_status_logs (
    application_id,
    from_status,
    to_status,
    internal_note,
    public_note,
    changed_by
  )
  VALUES (
    p_application_id,
    v_app.status,
    p_to_status,
    NULLIF(trim(p_internal_note), ''),
    NULLIF(trim(p_public_note), ''),
    v_staff_id
  );

  RETURN jsonb_build_object(
    'id', v_app.id,
    'ticket_code', v_app.ticket_code,
    'from_status', v_app.status,
    'to_status', p_to_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.transition_application_status(uuid, public.application_status, text, text, bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.transition_application_status(uuid, public.application_status, text, text, bigint) TO authenticated;

-- 9.4 Persistent Rate Limiter RPC (service_role only)
CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_key text,
  p_max_requests int,
  p_window_seconds int
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count int;
  v_window_start timestamptz;
BEGIN
  INSERT INTO public.rate_limits (key, count, window_start)
  VALUES (p_key, 1, now())
  ON CONFLICT (key) DO UPDATE
    SET
      count = CASE
        WHEN public.rate_limits.window_start + make_interval(secs => p_window_seconds) < now() THEN 1
        ELSE public.rate_limits.count + 1
      END,
      window_start = CASE
        WHEN public.rate_limits.window_start + make_interval(secs => p_window_seconds) < now() THEN now()
        ELSE public.rate_limits.window_start
      END
  RETURNING count, window_start INTO v_count, v_window_start;

  RETURN v_count <= p_max_requests;
END;
$$;

REVOKE ALL ON FUNCTION public.check_rate_limit(text, int, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(text, int, int) TO service_role;

-- 10. Table-Level Privileges (Defense in Depth alongside RLS)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Public (anon) can ONLY SELECT programs and checklist_items (filtered by RLS is_active = true)
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
GRANT SELECT ON public.programs, public.checklist_items TO anon;

-- Authenticated staff privileges (enforced by RLS is_active_staff() & get_staff_role())
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.programs, public.checklist_items TO authenticated;
GRANT SELECT ON public.applications, public.application_status_logs TO authenticated;
GRANT SELECT, UPDATE ON public.application_checklist_statuses TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.staff_profiles TO authenticated;

-- Service role full access
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;


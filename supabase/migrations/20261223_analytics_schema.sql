-- Personal Archive Studio — Privacy-Compliant Analytics Schema (v1.0.3)
-- Run in Supabase SQL Editor (or via `supabase db push`).

CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL DEFAULT 'session_start',
  timestamp TIMESTAMPTZ NOT NULL,
  app_version TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('desktop_web', 'mobile_web', 'mobile_app')),
  device_session_id UUID NOT NULL,
  device JSONB NOT NULL DEFAULT '{}'::jsonb,
  battery JSONB,
  network JSONB NOT NULL DEFAULT '{}'::jsonb,
  acquisition_and_engagement JSONB NOT NULL DEFAULT '{}'::jsonb,
  privacy_flag JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS public.analytics_locations (
  id BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  event TEXT NOT NULL DEFAULT 'location_update',
  timestamp TIMESTAMPTZ NOT NULL,
  app_version TEXT NOT NULL,
  device_session_id UUID NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  accuracy_meters DOUBLE PRECISION,
  source TEXT CHECK (source IN ('gps', 'wifi_network')),
  area_label TEXT
);

CREATE INDEX IF NOT EXISTS idx_analytics_sessions_device ON public.analytics_sessions(device_session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_created ON public.analytics_sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_locations_device ON public.analytics_locations(device_session_id);

-- Strict RLS: anonymous/authenticated clients may ONLY INSERT; only service_role / admins may read.
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_insert_analytics_sessions" ON public.analytics_sessions;
CREATE POLICY "allow_insert_analytics_sessions"
  ON public.analytics_sessions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "allow_insert_analytics_locations" ON public.analytics_locations;
CREATE POLICY "allow_insert_analytics_locations"
  ON public.analytics_locations FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

GRANT INSERT ON public.analytics_sessions TO anon, authenticated;
GRANT INSERT ON public.analytics_locations TO anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.analytics_sessions_id_seq TO anon, authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.analytics_locations_id_seq TO anon, authenticated;

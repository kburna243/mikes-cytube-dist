-- ==============================================================================
-- Betriebsruhe OS — PostgreSQL Row-Level Security (RLS) Setup
-- Ref: ai-tandem-Muster (FORCE RLS, Non-Bypassable App Role, Fail-Closed)
-- ==============================================================================

-- 1. Create App Role without BYPASSRLS
-- Passwort wird per Umgebungsvariable (APP_DB_PASSWORD / docker-init) gesetzt, nicht im SQL!
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'betriebsruhe_app') THEN
    CREATE ROLE betriebsruhe_app WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
  END IF;
END $$;

-- 1.1 Core Tables (Self-Contained SSoT)
CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE',
  plan TEXT NOT NULL DEFAULT 'PRAXIS_PRO',
  storage_region TEXT NOT NULL DEFAULT 'eu-central-1',
  data_class_floor TEXT NOT NULL DEFAULT 'public' CHECK (data_class_floor IN ('public', 'internal', 'sensitive')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ledger_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sequence_number BIGSERIAL,
  event_type TEXT NOT NULL,
  actor TEXT NOT NULL,
  payload JSONB NOT NULL,
  prev_hash TEXT NOT NULL,
  current_hash TEXT UNIQUE NOT NULL,
  tampered BOOLEAN NOT NULL DEFAULT false,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


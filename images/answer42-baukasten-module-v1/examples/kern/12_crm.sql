-- ==============================================================================
-- Betriebsruhe OS — Sprint 12: Modul CRM & Kontakte sowie Markenwerkstatt
-- Tabellen: crm_organizations, crm_contacts, crm_activities, tenant_brand
-- Verknüpfungen: acc_invoices (recipient_organization_id), prj_projects (client_organization_id)
-- RLS ENABLE + FORCE, Strict Tenant Isolation über app.tenant_id
-- ==============================================================================

-- 1. Tabelle: crm_organizations
CREATE TABLE IF NOT EXISTS crm_organizations (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  legal_form TEXT,
  address JSONB NOT NULL DEFAULT '{}',
  vat_id TEXT,
  type TEXT NOT NULL CHECK (type IN ('kunde', 'partner', 'foerderer', 'lieferant', 'behoerde', 'sonstiges')),
  website TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_organizations_tenant ON crm_organizations(tenant_id);
CREATE INDEX IF NOT EXISTS idx_crm_organizations_type ON crm_organizations(tenant_id, type);
CREATE INDEX IF NOT EXISTS idx_crm_organizations_name ON crm_organizations(tenant_id, name);

ALTER TABLE crm_organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_organizations FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_crm_organizations ON crm_organizations;
CREATE POLICY tenant_isolation_crm_organizations ON crm_organizations
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''));

-- 2. Tabelle: crm_contacts
CREATE TABLE IF NOT EXISTS crm_contacts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  organization_id TEXT REFERENCES crm_organizations(id) ON DELETE SET NULL,
  first_name TEXT,
  last_name TEXT NOT NULL,
  role TEXT,
  email TEXT,
  phone TEXT,
  marketing_consent BOOLEAN NOT NULL DEFAULT false,
  consent_date TIMESTAMPTZ,
  consent_source TEXT,
  is_anonymized BOOLEAN NOT NULL DEFAULT false,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_contacts_tenant ON crm_contacts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_org ON crm_contacts(tenant_id, organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_email ON crm_contacts(tenant_id, email);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_last_name ON crm_contacts(tenant_id, last_name);

ALTER TABLE crm_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_contacts FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_crm_contacts ON crm_contacts;
CREATE POLICY tenant_isolation_crm_contacts ON crm_contacts
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''));

-- 3. Tabelle: crm_activities
CREATE TABLE IF NOT EXISTS crm_activities (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  organization_id TEXT REFERENCES crm_organizations(id) ON DELETE CASCADE,
  contact_id TEXT REFERENCES crm_contacts(id) ON DELETE SET NULL,
  type TEXT NOT NULL CHECK (type IN ('notiz', 'anruf', 'meeting', 'email', 'modul_verweis', 'sonstiges')),
  activity_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT NOT NULL,
  module_ref JSONB,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_crm_activities_tenant ON crm_activities(tenant_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_org ON crm_activities(tenant_id, organization_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_contact ON crm_activities(tenant_id, contact_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_date ON crm_activities(tenant_id, activity_date);

ALTER TABLE crm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_activities FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_crm_activities ON crm_activities;
CREATE POLICY tenant_isolation_crm_activities ON crm_activities
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''));

-- 4. Tabelle: tenant_brand (Markenwerkstatt)
CREATE TABLE IF NOT EXISTS tenant_brand (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL UNIQUE REFERENCES tenants(id) ON DELETE CASCADE,
  brand_name TEXT NOT NULL,
  tokens JSONB NOT NULL DEFAULT '{}',
  theme_css TEXT,
  logo_vault_id TEXT,
  logo_monochrome_vault_id TEXT,
  logo_symbol_vault_id TEXT,
  contrast_warnings JSONB NOT NULL DEFAULT '[]',
  imported_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tenant_brand_tenant ON tenant_brand(tenant_id);

ALTER TABLE tenant_brand ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_brand FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tenant_isolation_tenant_brand ON tenant_brand;
CREATE POLICY tenant_isolation_tenant_brand ON tenant_brand
  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''))
  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), ''));

-- 5. Erweiterungen bestehender Tabellen
ALTER TABLE acc_invoices ADD COLUMN IF NOT EXISTS recipient_organization_id TEXT;
ALTER TABLE prj_projects ADD COLUMN IF NOT EXISTS client_organization_id TEXT;

-- 6. Berechtigungen für betriebsruhe_app
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'betriebsruhe_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON crm_organizations TO betriebsruhe_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON crm_contacts TO betriebsruhe_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON crm_activities TO betriebsruhe_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON tenant_brand TO betriebsruhe_app;
  END IF;
END $$;

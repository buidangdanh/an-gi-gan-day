SET LOCAL statement_timeout = 0;

ALTER TABLE site_visit_totals
 ADD COLUMN IF NOT EXISTS seasonal_theme text NOT NULL DEFAULT 'auto'
 CHECK (seasonal_theme IN ('auto', 'noel', 'off'));

INSERT INTO schema_migrations(version) VALUES('014') ON CONFLICT DO NOTHING;

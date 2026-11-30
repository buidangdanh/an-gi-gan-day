SET LOCAL statement_timeout = 0;

ALTER TABLE restaurants
 ADD COLUMN IF NOT EXISTS occasion_override text
  CHECK (occasion_override IS NULL OR occasion_override IN ('date', 'solo', 'none')),
 ADD COLUMN IF NOT EXISTS date_votes integer NOT NULL DEFAULT 0
  CHECK (date_votes >= 0),
 ADD COLUMN IF NOT EXISTS solo_votes integer NOT NULL DEFAULT 0
  CHECK (solo_votes >= 0);

CREATE TABLE IF NOT EXISTS restaurant_occasion_votes (
 voter_key text NOT NULL,
 restaurant_id uuid NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
 occasion text NOT NULL CHECK (occasion IN ('date', 'solo')),
 session_id text,
 account_id uuid REFERENCES accounts(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (voter_key, restaurant_id)
);

CREATE INDEX IF NOT EXISTS restaurant_occasion_votes_rest_idx
 ON restaurant_occasion_votes (restaurant_id);

CREATE INDEX IF NOT EXISTS restaurants_occasion_curated_idx
 ON restaurants (city_slug, occasion_override, date_votes DESC, solo_votes DESC)
 WHERE active AND NOT demo AND (occasion_override IS NOT NULL OR date_votes > 0 OR solo_votes > 0);

INSERT INTO schema_migrations(version) VALUES('015') ON CONFLICT DO NOTHING;

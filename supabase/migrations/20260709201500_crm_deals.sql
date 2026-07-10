CREATE TABLE IF NOT EXISTS crm_deals (
  id SERIAL PRIMARY KEY,
  client_name TEXT NOT NULL,
  deal_name TEXT NOT NULL,
  value NUMERIC NOT NULL,
  phone TEXT,
  stage TEXT NOT NULL DEFAULT 'lead',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

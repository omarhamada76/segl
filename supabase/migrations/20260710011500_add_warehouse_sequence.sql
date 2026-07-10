-- Create sequence for warehouses table and set it as the default for the id column.
CREATE SEQUENCE IF NOT EXISTS warehouses_id_seq;

ALTER TABLE warehouses ALTER COLUMN id SET DEFAULT nextval('warehouses_id_seq');

-- Sync the sequence with the existing max ID
SELECT setval('warehouses_id_seq', COALESCE((SELECT MAX(id) FROM warehouses), 0) + 1, false);

-- Ensure a default warehouse exists with ID 1
INSERT INTO warehouses (id, name_ar, name_en, is_active)
VALUES (1, 'المخزن الرئيسي', 'Main Warehouse', true)
ON CONFLICT (id) DO NOTHING;


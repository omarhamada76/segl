-- Create tenants table and link it to users
CREATE TABLE IF NOT EXISTS public.tenants (
  id VARCHAR(255) PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- Ensure a default tenant exists
INSERT INTO public.tenants (id, name)
VALUES ('default', 'المخزن الرئيسي')
ON CONFLICT (id) DO NOTHING;

-- Add tenant_id to public.users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS tenant_id VARCHAR(255) REFERENCES public.tenants(id) DEFAULT 'default';

-- Update existing users to point to 'default' tenant
UPDATE public.users SET tenant_id = 'default' WHERE tenant_id IS NULL;

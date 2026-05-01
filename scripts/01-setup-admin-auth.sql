-- Create admin_credentials table
CREATE TABLE IF NOT EXISTS admin_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create scanner_config table for global scanner configuration
CREATE TABLE IF NOT EXISTS scanner_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upi_id TEXT NOT NULL,
  qr_code TEXT,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_by UUID REFERENCES admin_credentials(id)
);

-- Insert default admin credentials
-- Username: admin
-- Password: Admin@12345
INSERT INTO admin_credentials (username, password_hash)
VALUES (
  'admin',
  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/GOK'
)
ON CONFLICT (username) DO NOTHING;

-- Insert default scanner config
INSERT INTO scanner_config (upi_id)
VALUES ('9479569520@ybl')
ON CONFLICT (id) DO NOTHING;

-- Enable RLS
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE scanner_config ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
DROP POLICY IF EXISTS "Allow read scanner_config" ON scanner_config;
DROP POLICY IF EXISTS "Allow read admin_credentials" ON admin_credentials;

CREATE POLICY "Allow read scanner_config" ON scanner_config FOR SELECT USING (true);
CREATE POLICY "Allow read admin_credentials" ON admin_credentials FOR SELECT USING (true);

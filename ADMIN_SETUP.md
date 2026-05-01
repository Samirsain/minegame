# Admin Panel Setup Guide

## Default Admin Credentials

Once you run the SQL setup below, you can login with:

- **Username:** `admin`
- **Password:** `Admin@12345`

## Step 1: Create Database Tables in Supabase

1. Go to your Supabase dashboard
2. Open the SQL Editor
3. Run the following SQL:

```sql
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
-- Password: Admin@12345 (hashed with SHA256)
INSERT INTO admin_credentials (username, password_hash)
VALUES (
  'admin',
  '77fcdb4619a6f7a5a97ceaf2c95b3a21669a93cfb3d8e93f3c18a1a99e1fccb1'
)
ON CONFLICT (username) DO NOTHING;

-- Insert default scanner config
INSERT INTO scanner_config (upi_id, qr_code)
VALUES ('9479569520@ybl', NULL)
ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE admin_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE scanner_config ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow read scanner_config" ON scanner_config;
DROP POLICY IF EXISTS "Allow read admin_credentials" ON admin_credentials;

-- Create RLS policies
CREATE POLICY "Allow read scanner_config" ON scanner_config FOR SELECT USING (true);
CREATE POLICY "Allow read admin_credentials" ON admin_credentials FOR SELECT USING (true);
```

## Step 2: Important Security Notes

- The default password hash corresponds to `Admin@12345`
- Change these credentials after first login in the admin panel
- DO NOT share your admin credentials
- All users will see the same scanner configuration set by the admin

## Step 3: Login to Admin Panel

1. Navigate to `/admin`
2. Login with the default credentials above
3. Update the UPI ID and QR code as needed
4. All changes will be visible to all users immediately

## Changing Admin Password

To change the admin password:

1. Generate a new SHA256 hash of your password
2. Run this SQL in Supabase:

```sql
UPDATE admin_credentials 
SET password_hash = 'YOUR_NEW_SHA256_HASH_HERE'
WHERE username = 'admin';
```

You can generate SHA256 hashes at: https://www.tools.ioxio.com/php-hash-generator (select SHA256)

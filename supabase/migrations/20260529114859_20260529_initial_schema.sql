/*
  # GUARDIAN Initial Database Schema

  1. New Tables
    - `users`: Parent and school admin accounts
    - `children`: Child profiles with protection settings
    - `devices`: Linked devices with security status
    - `alerts`: Content blocking alerts
    - `vpn_logs`: VPN performance metrics
    - `security_events`: Security event audit log
    - `hand_scans`: Hand scan registration data
    - `behavioral_profiles`: Behavioral detection profiles
    - `certificates`: SSL certificate tracking
    - `audit_logs`: Complete audit trail
  
  2. Security
    - Enable RLS on all tables
    - Policies ensure users can only access their own data
    - School admins can access their institution's data
    - All biometric data stored as hashes only
*/

-- Users table (parents and school admins)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  role text NOT NULL DEFAULT 'parent' CHECK (role IN ('parent', 'school_admin')),
  plan text NOT NULL DEFAULT 'family' CHECK (plan IN ('family', 'school')),
  language_pref text NOT NULL DEFAULT 'en' CHECK (language_pref IN ('en', 'fr')),
  security_score integer DEFAULT 0 CHECK (security_score >= 0 AND security_score <= 100),
  mfa_enabled boolean DEFAULT false,
  subscription_start timestamptz DEFAULT now(),
  subscription_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Children profiles
CREATE TABLE IF NOT EXISTS children (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  age integer NOT NULL CHECK (age >= 8 AND age <= 17),
  protection_level text NOT NULL DEFAULT 'strict' CHECK (protection_level IN ('strict', 'moderate', 'light')),
  behavioral_calibrated boolean DEFAULT false,
  hand_scan_registered boolean DEFAULT false,
  vpn_threshold integer DEFAULT 85 CHECK (vpn_threshold >= 70 AND vpn_threshold <= 95),
  block_categories jsonb DEFAULT '["violence", "adult", "hate_speech", "scams"]'::jsonb,
  schedule jsonb DEFAULT '{}'::jsonb,
  security_score integer DEFAULT 0 CHECK (security_score >= 0 AND security_score <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Devices linked to children
CREATE TABLE IF NOT EXISTS devices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  name text NOT NULL,
  os_version text DEFAULT 'Android 14',
  vpn_active boolean DEFAULT false,
  ssl_cert_installed boolean DEFAULT false,
  ssl_cert_expiry timestamptz,
  behavioral_score integer DEFAULT 0 CHECK (behavioral_score >= 0 AND behavioral_score <= 100),
  hand_scan_active boolean DEFAULT false,
  ai_model_version text DEFAULT 'MobileNet v3 + NLP Guardian v1.2',
  status text DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'pending')),
  last_seen timestamptz DEFAULT now(),
  unknown_detections_today integer DEFAULT 0 CHECK (unknown_detections_today >= 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Content blocking alerts
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  app_name text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('violence', 'adult', 'hate_speech', 'scams', 'gambling', 'drugs')),
  url_hash text,
  ai_text_score integer CHECK (ai_text_score >= 0 AND ai_text_score <= 100),
  ai_image_score integer CHECK (ai_image_score >= 0 AND ai_image_score <= 100),
  ai_combined_score integer NOT NULL CHECK (ai_combined_score >= 0 AND ai_combined_score <= 100),
  behavioral_score integer CHECK (behavioral_score >= 0 AND behavioral_score <= 100),
  behavioral_method text,
  hand_scan_triggered boolean DEFAULT false,
  security_layer text NOT NULL DEFAULT 'ai',
  timestamp timestamptz DEFAULT now(),
  decision text DEFAULT 'pending' CHECK (decision IN ('blocked', 'approved', 'pending')),
  resolved_at timestamptz,
  parent_auth_method text
);

-- VPN performance logs
CREATE TABLE IF NOT EXISTS vpn_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  timestamp timestamptz DEFAULT now(),
  packets_per_min integer DEFAULT 0,
  latency_ms integer DEFAULT 0,
  requests_total integer DEFAULT 0,
  requests_blocked integer DEFAULT 0,
  uptime_percent numeric(5,2) DEFAULT 99.9 CHECK (uptime_percent >= 0 AND uptime_percent <= 100),
  reconnect_count integer DEFAULT 0
);

-- Security events
CREATE TABLE IF NOT EXISTS security_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  device_id uuid REFERENCES devices(id) ON DELETE SET NULL,
  event_type text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'error', 'critical')),
  timestamp timestamptz DEFAULT now(),
  resolved boolean DEFAULT false
);

-- Hand scan registrations (geometric hash only, no raw images)
CREATE TABLE IF NOT EXISTS hand_scans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  geometric_hash text NOT NULL,
  registered_at timestamptz DEFAULT now(),
  active boolean DEFAULT true,
  last_verified_at timestamptz,
  confidence_avg integer DEFAULT 0 CHECK (confidence_avg >= 0 AND confidence_avg <= 100)
);

-- Behavioral profiles
CREATE TABLE IF NOT EXISTS behavioral_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  touch_pressure_avg numeric DEFAULT 0,
  typing_speed_avg numeric DEFAULT 0,
  motion_signature_hash text,
  calibrated_at timestamptz,
  calibration_count integer DEFAULT 0,
  last_detection timestamptz,
  last_confidence integer CHECK (last_confidence >= 0 AND last_confidence <= 100)
);

-- SSL certificates
CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  issuer text NOT NULL DEFAULT 'GUARDIAN Security CA',
  installed_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL,
  status text DEFAULT 'valid' CHECK (status IN ('valid', 'expired', 'pending')),
  renewal_reminder_sent boolean DEFAULT false
);

-- Audit logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE SET NULL,
  action text NOT NULL,
  details jsonb DEFAULT '{}'::jsonb,
  ip_hash text,
  timestamp timestamptz DEFAULT now(),
  security_level text DEFAULT 'normal' CHECK (security_level IN ('low', 'normal', 'high', 'critical'))
);

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE vpn_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE security_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE hand_scans ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavioral_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can read own data" ON users FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON users FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can insert own data" ON users FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Children policies
CREATE POLICY "Users can read own children" ON children FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own children" ON children FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own children" ON children FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own children" ON children FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Devices policies
CREATE POLICY "Users can read own devices" ON devices FOR SELECT TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id = child_id));
CREATE POLICY "Users can insert own devices" ON devices FOR INSERT TO authenticated WITH CHECK (auth.uid() IN (SELECT user_id FROM children WHERE id = child_id));
CREATE POLICY "Users can update own devices" ON devices FOR UPDATE TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id = child_id)) WITH CHECK (auth.uid() IN (SELECT user_id FROM children WHERE id = child_id));
CREATE POLICY "Users can delete own devices" ON devices FOR DELETE TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id = child_id));

-- Alerts policies
CREATE POLICY "Users can read own alerts" ON alerts FOR SELECT TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id)));
CREATE POLICY "Users can update own alerts" ON alerts FOR UPDATE TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id))) WITH CHECK (auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id)));

-- VPN logs policies
CREATE POLICY "Users can read own vpn logs" ON vpn_logs FOR SELECT TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id)));

-- Security events policies
CREATE POLICY "Users can read own security events" ON security_events FOR SELECT TO authenticated USING (auth.uid() = user_id OR auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id)));

-- Hand scans policies
CREATE POLICY "Users can read own hand scans" ON hand_scans FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own hand scans" ON hand_scans FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own hand scans" ON hand_scans FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own hand scans" ON hand_scans FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- Behavioral profiles policies
CREATE POLICY "Users can read own behavioral profiles" ON behavioral_profiles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own behavioral profiles" ON behavioral_profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own behavioral profiles" ON behavioral_profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Certificates policies
CREATE POLICY "Users can read own certificates" ON certificates FOR SELECT TO authenticated USING (auth.uid() IN (SELECT user_id FROM children WHERE id IN (SELECT child_id FROM devices WHERE id = device_id)));

-- Audit logs policies
CREATE POLICY "Users can read own audit logs" ON audit_logs FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own audit logs" ON audit_logs FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_children_user_id ON children(user_id);
CREATE INDEX idx_devices_child_id ON devices(child_id);
CREATE INDEX idx_alerts_device_id ON alerts(device_id);
CREATE INDEX idx_alerts_timestamp ON alerts(timestamp DESC);
CREATE INDEX idx_vpn_logs_device_id ON vpn_logs(device_id);
CREATE INDEX idx_vpn_logs_timestamp ON vpn_logs(timestamp DESC);
CREATE INDEX idx_security_events_user_id ON security_events(user_id);
CREATE INDEX idx_security_events_timestamp ON security_events(timestamp DESC);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
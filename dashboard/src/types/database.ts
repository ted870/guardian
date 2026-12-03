export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'parent' | 'school_admin';
  plan: 'family' | 'school';
  language_pref: 'en' | 'fr';
  security_score: number;
  mfa_enabled: boolean;
  subscription_start: string;
  subscription_end?: string;
  created_at: string;
  updated_at: string;
}

export interface Child {
  id: string;
  user_id: string;
  name: string;
  age: number;
  protection_level: 'strict' | 'moderate' | 'light';
  behavioral_calibrated: boolean;
  hand_scan_registered: boolean;
  vpn_threshold: number;
  block_categories: string[];
  schedule: Record<string, unknown>;
  security_score: number;
  created_at: string;
  updated_at: string;
  devices?: Device[];
}

export interface Device {
  id: string;
  child_id: string;
  name: string;
  os_version: string;
  vpn_active: boolean;
  ssl_cert_installed: boolean;
  ssl_cert_expiry?: string;
  behavioral_score: number;
  hand_scan_active: boolean;
  ai_model_version: string;
  status: 'online' | 'offline' | 'pending';
  last_seen: string;
  unknown_detections_today: number;
  created_at: string;
  updated_at: string;
  child?: Child;
}

export interface Alert {
  id: string;
  device_id: string;
  app_name: string;
  content_type: 'violence' | 'adult' | 'hate_speech' | 'scams' | 'gambling' | 'drugs';
  url_hash?: string;
  ai_text_score?: number;
  ai_image_score?: number;
  ai_combined_score: number;
  behavioral_score?: number;
  behavioral_method?: string;
  hand_scan_triggered: boolean;
  security_layer: string;
  timestamp: string;
  decision: 'blocked' | 'approved' | 'pending';
  resolved_at?: string;
  parent_auth_method?: string;
  device?: Device;
}

export interface VpnLog {
  id: string;
  device_id: string;
  timestamp: string;
  packets_per_min: number;
  latency_ms: number;
  requests_total: number;
  requests_blocked: number;
  uptime_percent: number;
  reconnect_count: number;
}

export interface SecurityEvent {
  id: string;
  user_id?: string;
  device_id?: string;
  event_type: string;
  description: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  timestamp: string;
  resolved: boolean;
}

export interface HandScan {
  id: string;
  user_id: string;
  geometric_hash: string;
  registered_at: string;
  active: boolean;
  last_verified_at?: string;
  confidence_avg: number;
}

export interface BehavioralProfile {
  id: string;
  user_id: string;
  touch_pressure_avg: number;
  typing_speed_avg: number;
  motion_signature_hash?: string;
  calibrated_at?: string;
  calibration_count: number;
  last_detection?: string;
  last_confidence?: number;
}

export interface Certificate {
  id: string;
  device_id: string;
  issuer: string;
  installed_at: string;
  expires_at: string;
  status: 'valid' | 'expired' | 'pending';
  renewal_reminder_sent: boolean;
}

export interface AuditLog {
  id: string;
  user_id?: string;
  action: string;
  details: Record<string, unknown>;
  ip_hash?: string;
  timestamp: string;
  security_level: 'low' | 'normal' | 'high' | 'critical';
}

export interface SecurityStatus {
  vpnActive: boolean;
  vpnStatus: 'active' | 'inactive' | 'reconnecting';
  vpnPacketsPerMin: number;
  vpnUptime: number;

  sslCertInstalled: boolean;
  sslCertStatus: 'valid' | 'expired' | 'pending';
  sslCertExpiry: string;

  aiModelStatus: 'active' | 'inactive' | 'error';
  aiModelVersion: string;
  aiLatency: number;
  aiAnalysesToday: number;

  behavioralActive: boolean;
  encryptionEnabled: boolean;
  privacyCompliant: boolean;

  securityScore: number;
}

export interface DetectionResult {
  type: 'parent' | 'child' | 'unknown';
  confidence: number;
  method: string;
  timestamp: string;
}